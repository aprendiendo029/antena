import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import {
  INITIAL_VIDEOS,
  SECTION_META,
  VideoEpisodeItem,
} from '../data/blogContent';
import { SpritePreview } from '../components/ui/SpritePreview';
import { MacTheme } from '../utils/theme';

export interface VideosSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

const VIDEO_TOPICS: Array<'Todos' | VideoEpisodeItem['topic']> = [
  'Todos',
  'Paseos y Parques',
  'Lecturas en Banca',
  'Bitácora Macintosh',
];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Deterministic channel number (CH 02 .. CH 99) for each archive video index
 */
const ARCHIVE_CHANNELS: number[] = [
  2, 4, 7, 9, 11, 13, 18, 22, 27, 33, 41, 54, 68, 84, 92, 99,
];

function formatChannelCode(videoIndex: number): string {
  const ch =
    ARCHIVE_CHANNELS[videoIndex % ARCHIVE_CHANNELS.length] ??
    ((videoIndex * 7 + 2) % 98) + 2;
  return `CH ${String(ch).padStart(2, '0')}`;
}

/**
 * Pure Web Audio API Synthesizer for "Televisor Analógico · Zapping de Antena"
 * Zero external audio assets (.mp3/.wav).
 * Synthesizes:
 * 1. Dial Clicks: Sharp mechanical rotary tuner clicks as the knob spins and decelerates.
 * 2. Static Noise Bursts: Soft band-pass filtered white noise pulses while static snow is on screen.
 * 3. Lock Chime: Short retro harmonic tone upon locking ("SEÑAL ENCONTRADA").
 */
class AnalogTVZappingAudioSynth {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * 1. Mechanical rotary dial click + 2. Soft band-pass static burst during channel zapping
   */
  public playZappingStep(progressRatio: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // A. Sharp rotary switch click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    const baseFreq = 980 - progressRatio * 340;
    clickOsc.frequency.setValueAtTime(baseFreq, now);
    clickOsc.frequency.exponentialRampToValueAtTime(160, now + 0.022);

    clickGain.gain.setValueAtTime(0.12, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.024);

    // B. Soft band-pass filtered white noise burst (CRT static snow)
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.048));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = 1 - i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.055, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);
  }

  /**
   * 3. Short retro harmonic lock chime upon locking ("SEÑAL ENCONTRADA")
   */
  public playSignalLockedChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Dual-note 1-bit harmonic lock chime (A5 -> E6)
    const notes = [
      { freq: 880, start: 0, dur: 0.075 },
      { freq: 1318.5, start: 0.068, dur: 0.13 },
    ];

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.08, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.01);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export type TVTunerState = 'idle' | 'zapping' | 'locked';

/**
 * Deterministic 1-bit static snow pattern matrix (8x6 blocks) for the CRT zapping frames
 */
const STATIC_SNOW_CELLS = Array.from({ length: 48 }, (_, i) => i);

export const VideosSection: React.FC<VideosSectionProps> = ({
  hidden = false,
  theme,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<
    'Todos' | VideoEpisodeItem['topic']
  >('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<VideoEpisodeItem | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(25);

  // Featured single newest video (isNew: true)
  const newestVideo = useMemo(
    () => INITIAL_VIDEOS.find((v) => v.isNew) || INITIAL_VIDEOS[0],
    []
  );

  // "Televisor Analógico · Zapping de Antena" states
  const [tunerState, setTunerState] = useState<TVTunerState>('locked');
  const [tunedIndex, setTunedIndex] = useState<number>(1);
  const [watchedInSession, setWatchedInSession] = useState<string[]>([
    INITIAL_VIDEOS[1]?.id || INITIAL_VIDEOS[0].id,
  ]);
  const [knobAngleDeg, setKnobAngleDeg] = useState<number>(30);
  const [staticFrameSeed, setStaticFrameSeed] = useState<number>(0);
  const [zappingChannelNum, setZappingChannelNum] = useState<number>(4);
  const [lockBlinkStep, setLockBlinkStep] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const synthRef = useRef<AnalogTVZappingAudioSynth | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearZappingTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    synthRef.current = new AnalogTVZappingAudioSynth();
    return () => {
      clearZappingTimers();
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, [clearZappingTimers]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_VIDEOS.filter((v) => {
      const matchesTopic =
        selectedTopic === 'Todos' || v.topic === selectedTopic;
      const matchesQuery =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        v.episodeNumber.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q);
      return matchesTopic && matchesQuery;
    });
  }, [selectedTopic, searchQuery]);

  useEffect(() => {
    if (!isPlayingPreview || !activeVideo) return;
    const interval = setInterval(() => {
      setProgressPct((prev) => (prev >= 100 ? 0 : prev + 5));
    }, 600);
    return () => clearInterval(interval);
  }, [isPlayingPreview, activeVideo]);

  const handleOpenVideo = (video: VideoEpisodeItem) => {
    setActiveVideo(video);
    setActiveChapterIdx(0);
    setProgressPct(20);
    setIsPlayingPreview(true);
  };

  const handleCloseVideo = () => {
    setIsPlayingPreview(false);
    setActiveVideo(null);
  };

  // Trigger ~2.2s Analog TV Zapping Sequence across the archive (prioritizing unwatched clips)
  const handleTriggerZapping = useCallback(() => {
    if (tunerState === 'zapping' || INITIAL_VIDEOS.length === 0) return;
    clearZappingTimers();

    // Prioritize unwatched videos in the current session
    const unwatched = INITIAL_VIDEOS.map((v, idx) => ({
      id: v.id,
      idx,
    })).filter(
      (item) =>
        !watchedInSession.includes(item.id) && item.idx !== tunedIndex
    );

    let winnerIndex = 0;
    let resetSession = false;

    if (unwatched.length > 0) {
      const picked =
        unwatched[Math.floor(Math.random() * unwatched.length)];
      winnerIndex = picked.idx;
    } else {
      resetSession = true;
      const otherIndices = INITIAL_VIDEOS.map((_, idx) => idx).filter(
        (idx) => idx !== tunedIndex
      );
      winnerIndex =
        otherIndices[Math.floor(Math.random() * otherIndices.length)] ?? 0;
    }

    const winnerVideo = INITIAL_VIDEOS[winnerIndex];
    const winnerChannel =
      ARCHIVE_CHANNELS[winnerIndex % ARCHIVE_CHANNELS.length] ?? 14;

    // Respect prefers-reduced-motion: jump directly to the locked video without flickering
    if (prefersReducedMotion()) {
      setTunedIndex(winnerIndex);
      setZappingChannelNum(winnerChannel);
      setKnobAngleDeg((prev) => (prev + 45) % 360);
      setTunerState('locked');
      setLockBlinkStep(0);
      setWatchedInSession((prev) =>
        resetSession ? [winnerVideo.id] : [...prev, winnerVideo.id]
      );
      if (soundEnabled && synthRef.current) {
        synthRef.current.playSignalLockedChime();
      }
      return;
    }

    // Enter zapping state (~2.15s decelerating sequence across 16 steps)
    setTunerState('zapping');
    setLockBlinkStep(0);

    const totalSteps = 16;
    const sequenceIndices: number[] = [];
    let cursor = tunedIndex;

    for (let i = 0; i < totalSteps - 1; i++) {
      cursor = (cursor + 1 + (i % 3)) % INITIAL_VIDEOS.length;
      if (i === totalSteps - 2 && cursor === winnerIndex) {
        cursor = (cursor + 1) % INITIAL_VIDEOS.length;
      }
      sequenceIndices.push(cursor);
    }
    sequenceIndices.push(winnerIndex);

    let elapsed = 0;
    sequenceIndices.forEach((vidIdx, stepIdx) => {
      const progress = stepIdx / (totalSteps - 1);
      // Fast zapping ticks (~55ms) decelerating smoothly to ~235ms before lock-on
      const stepDelay = Math.round(55 + Math.pow(progress, 2.1) * 185);
      elapsed += stepDelay;

      const t = setTimeout(() => {
        const ch =
          ARCHIVE_CHANNELS[vidIdx % ARCHIVE_CHANNELS.length] ??
          ((vidIdx * 7 + 2) % 98) + 2;

        setTunedIndex(vidIdx);
        setZappingChannelNum(ch);
        setStaticFrameSeed((prev) => prev + 1);
        setKnobAngleDeg((prev) => prev + 28);

        if (soundEnabled && synthRef.current && stepIdx < totalSteps - 1) {
          synthRef.current.playZappingStep(progress);
        }

        // Final step: Lock onto signal & blink "SEÑAL ENCONTRADA" 3 times
        if (stepIdx === totalSteps - 1) {
          setTunerState('locked');
          setWatchedInSession((prev) =>
            resetSession ? [winnerVideo.id] : [...prev, winnerVideo.id]
          );

          if (soundEnabled && synthRef.current) {
            synthRef.current.playSignalLockedChime();
          }

          // Blink "SEÑAL ENCONTRADA" 3 times (steps 1..6)
          [1, 2, 3, 4, 5, 0].forEach((bStep, bIdx) => {
            const bt = setTimeout(() => {
              setLockBlinkStep(bStep);
            }, (bIdx + 1) * 155);
            timersRef.current.push(bt);
          });
        }
      }, elapsed);

      timersRef.current.push(t);
    });
  }, [
    tunerState,
    clearZappingTimers,
    watchedInSession,
    tunedIndex,
    soundEnabled,
  ]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && synthRef.current) {
      synthRef.current.playZappingStep(0.3);
    }
  };

  const currentTunedVideo =
    INITIAL_VIDEOS[tunedIndex] || INITIAL_VIDEOS[1] || INITIAL_VIDEOS[0];
  const currentChannelCode =
    tunerState === 'zapping'
      ? `CH ${String(zappingChannelNum).padStart(2, '0')}`
      : formatChannelCode(tunedIndex);
  const isZapping = tunerState === 'zapping';
  const isLocked = tunerState === 'locked';

  return (
    <div
      id="section-videos"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.videos.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              QuickTime 1-Bit • {filteredVideos.length} episodios
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Videos</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí nuestra versión en video de nuestros apuntes
          </p>
        </div>

        {/* Topic Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {VIDEO_TOPICS.map((topic) => {
            const isActive = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold ${
                  isActive ? 'mac-chip-active' : ''
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Retro QuickTime Video Player Modal */}
      {activeVideo && (
        <div
          id="video-player-modal"
          className="border-2 rounded-md overflow-hidden border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
        >
          <div className="mac-titlebar px-3 py-1.5 flex items-center justify-between">
            <button
              id="btn-close-video"
              type="button"
              onClick={handleCloseVideo}
              className="mac-btn px-2.5 py-0.5 text-[11px] font-mono-mac font-bold"
            >
              ✕ Cerrar reproductor
            </button>
            <span className="mac-title-pill px-2.5 py-0.5 text-[11px] font-mono-mac font-bold rounded-sm truncate">
              QuickTime_Player — {activeVideo.episodeNumber}.mov
            </span>
            <div className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>

          <div className="p-5 sm:p-6 space-y-4 bg-[var(--mac-surface)]">
            {/* Retro 1-bit Dither Screen Canvas Stage */}
            <div className="mac-dither-box border-2 rounded-md p-6 sm:p-8 flex flex-col items-center justify-center gap-4 text-center relative border-[var(--mac-border)]">
              <div className="flex items-center justify-between w-full font-mono-mac text-[11px]">
                <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                  {activeVideo.episodeNumber} • {activeVideo.topic}
                </span>
                <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                  {isPlayingPreview ? '▶ REPRODUCIENDO' : '❚❚ EN PAUSA'} •{' '}
                  {activeVideo.duration}
                </span>
              </div>

              <div className="p-4 border-2 rounded-md flex flex-col items-center gap-3 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                <SpritePreview
                  spriteKey={activeVideo.sprite}
                  theme={theme}
                  width={64}
                  height={64}
                  className="w-16 h-16"
                />
                <span className="font-pixel text-xs sm:text-sm">
                  {activeVideo.chapters[activeChapterIdx]?.label ||
                    activeVideo.title}
                </span>
                <span className="font-mono-mac text-[11px] text-[var(--mac-muted)]">
                  Marca de tiempo:{' '}
                  {activeVideo.chapters[activeChapterIdx]?.time || '00:00'} /{' '}
                  {activeVideo.duration}
                </span>
              </div>

              {/* QuickTime Transport Controls */}
              <div className="w-full flex items-center gap-3 p-2.5 border-2 rounded-md font-mono-mac text-xs border-[var(--mac-border)] bg-[var(--mac-surface)]">
                <button
                  type="button"
                  onClick={() => setIsPlayingPreview((prev) => !prev)}
                  className="mac-btn-primary px-3 py-1 text-xs font-bold shrink-0"
                >
                  {isPlayingPreview ? '❚❚ Pausar' : '▶ Reproducir'}
                </button>
                <div className="flex-1 mac-progress-track">
                  <div
                    className="mac-progress-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold shrink-0">
                  {activeVideo.duration}
                </span>
              </div>
            </div>

            {/* Video Metadata & Interactive Chapters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-7 space-y-2">
                <h3 className="font-pixel text-base sm:text-lg leading-snug">
                  {activeVideo.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--mac-muted)]">
                  {activeVideo.summary}
                </p>
                <p className="p-2.5 border rounded font-mono-mac text-[11px] border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                  <strong>Nota de producción:</strong>{' '}
                  {activeVideo.transcriptNote}
                </p>
              </div>

              <div className="md:col-span-5 p-3 border-2 rounded-md space-y-2 font-mono-mac text-xs border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                <span className="font-bold uppercase text-[10px] tracking-wider block">
                  Capítulos del video (clic para saltar):
                </span>
                <div className="flex flex-col gap-1.5">
                  {activeVideo.chapters.map((chap, idx) => {
                    const isCurrent = idx === activeChapterIdx;
                    return (
                      <button
                        key={chap.time}
                        type="button"
                        onClick={() => {
                          setActiveChapterIdx(idx);
                          setProgressPct(
                            Math.round(
                              ((idx + 1) / activeVideo.chapters.length) * 85
                            )
                          );
                          setIsPlayingPreview(true);
                        }}
                        className={`mac-btn px-2.5 py-1.5 text-left text-[11px] flex items-center justify-between gap-2 ${
                          isCurrent ? 'mac-chip-active' : ''
                        }`}
                      >
                        <span className="truncate">{chap.label}</span>
                        <span className="font-bold shrink-0">{chap.time}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. EXCLUSIVE "NUEVO" BADGE (Most Recent Video Only) */}
      <section
        id="video-nuevo-highlight"
        aria-label="Video más reciente"
        className="fred-console-frame rounded-md overflow-hidden relative"
      >
        <div className="px-3.5 py-2 border-b-2 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-[var(--fred-border)] bg-[var(--fred-pad-idle)]">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Crisp 1-Bit Retro Pixelated Flag/Ribbon Badge labeled NUEVO */}
            <div
              id="bandera-video-nuevo"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 rounded-sm font-pixel text-[11px] tracking-wide bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] border-[var(--fred-border)] shadow-[2px_2px_0px_var(--fred-border)]"
            >
              <span aria-hidden="true">★</span>
              <span>NUEVO</span>
            </div>
            <span className="font-bold text-[var(--fred-ink-dark)]">
              Estreno más reciente en videoblog ({newestVideo.episodeNumber})
            </span>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded fred-tag-pill">
            ▶ {newestVideo.duration}
          </span>
        </div>

        <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--fred-surface)]">
          <div className="flex items-start gap-3.5 max-w-3xl">
            <div className="p-2.5 rounded-md shrink-0 hidden sm:block fred-tag-pill">
              <SpritePreview
                spriteKey={newestVideo.sprite}
                theme={theme}
                width={40}
                height={40}
                className="w-10 h-10"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[11px]">
                <span className="px-2 py-0.5 rounded font-bold fred-tag-pill">
                  {newestVideo.topic}
                </span>
                <span className="font-bold text-[var(--fred-ink-muted)]">
                  {newestVideo.episodeNumber} • {newestVideo.date}
                </span>
              </div>
              <h3 className="font-pixel text-base sm:text-lg leading-snug text-[var(--fred-ink-dark)]">
                {newestVideo.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-muted)]">
                {newestVideo.summary}
              </p>
            </div>
          </div>

          <button
            id="btn-play-newest-video"
            type="button"
            onClick={() => handleOpenVideo(newestVideo)}
            className="fred-btn-primary px-4 py-2.5 text-xs font-mono-mac font-bold shrink-0 self-start md:self-center"
          >
            ▶ Reproducir video
          </button>
        </div>
      </section>

      {/* 2. SIGNATURE INTERACTIVE MODULE: "Televisor Analógico · Zapping de Antena" (1-Bit Pixel-Art Edition) */}
      <section
        id="televisor-analogico-window"
        aria-label="Televisor Analógico Zapping de Antena"
        className="fred-console-frame rounded-md overflow-hidden"
      >
        {/* Classic Mac Window Titlebar */}
        <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
          <div
            className="w-3.5 h-3.5 border-2 rounded-sm shrink-0 bg-[var(--fred-surface)] border-[var(--fred-border)]"
            aria-hidden="true"
          />
          <span className="fred-title-pill px-3 py-0.5 text-xs font-mono-mac font-bold rounded-sm">
            Televisor Analógico · Zapping de Antena
          </span>
          <div className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </div>

        <div className="p-4 sm:p-7 space-y-6">
          {/* 1-BIT PIXELATED RETRO TELEVISION SET (Stepped Pixel-Art Blueprint of report_4950b9_revised.png) */}
          <div className="max-w-3xl mx-auto flex flex-col items-center">
            {/* A. 1-Bit Stepped Pixel Rabbit-Ear Antennas on Top (64x22 crisp pixel grid) */}
            <div
              id="tv-rabbit-ears"
              aria-hidden="true"
              className="w-60 sm:w-72 h-20 sm:h-24 flex items-end justify-center select-none pointer-events-none -mb-[2px]"
            >
              <svg
                viewBox="0 0 64 22"
                className="w-full h-full overflow-visible"
                shapeRendering="crispEdges"
              >
                {/* Left Pixelated Bead Tip (4x4 stepped pixel cluster) */}
                <rect x="9" y="1" width="4" height="4" fill="var(--fred-border)" />
                <rect x="8" y="2" width="6" height="2" fill="var(--fred-border)" />
                <rect x="10" y="0" width="2" height="6" fill="var(--fred-border)" />
                <rect x="10" y="2" width="2" height="2" fill="var(--fred-surface)" />

                {/* Left Bresenham Staircase Antenna Rod */}
                <rect x="13" y="4" width="2" height="2" fill="var(--fred-border)" />
                <rect x="15" y="6" width="2" height="2" fill="var(--fred-border)" />
                <rect x="17" y="8" width="2" height="2" fill="var(--fred-border)" />
                <rect x="19" y="10" width="2" height="2" fill="var(--fred-border)" />
                <rect x="21" y="12" width="2" height="2" fill="var(--fred-border)" />
                <rect x="23" y="14" width="2" height="2" fill="var(--fred-border)" />
                <rect x="25" y="16" width="2" height="2" fill="var(--fred-border)" />

                {/* Right Pixelated Bead Tip (4x4 stepped pixel cluster) */}
                <rect x="51" y="1" width="4" height="4" fill="var(--fred-border)" />
                <rect x="50" y="2" width="6" height="2" fill="var(--fred-border)" />
                <rect x="52" y="0" width="2" height="6" fill="var(--fred-border)" />
                <rect x="52" y="2" width="2" height="2" fill="var(--fred-surface)" />

                {/* Right Bresenham Staircase Antenna Rod */}
                <rect x="49" y="4" width="2" height="2" fill="var(--fred-border)" />
                <rect x="47" y="6" width="2" height="2" fill="var(--fred-border)" />
                <rect x="45" y="8" width="2" height="2" fill="var(--fred-border)" />
                <rect x="43" y="10" width="2" height="2" fill="var(--fred-border)" />
                <rect x="41" y="12" width="2" height="2" fill="var(--fred-border)" />
                <rect x="39" y="14" width="2" height="2" fill="var(--fred-border)" />
                <rect x="37" y="16" width="2" height="2" fill="var(--fred-border)" />

                {/* Central Stepped Pixel Dome Mounting Base */}
                <rect x="27" y="16" width="10" height="2" fill="var(--fred-border)" />
                <rect x="25" y="18" width="14" height="2" fill="var(--fred-border)" />
                <rect x="23" y="20" width="18" height="2" fill="var(--fred-border)" />
                {/* Inner 1-bit pixel highlight inside dome */}
                <rect x="29" y="18" width="6" height="2" fill="var(--fred-pad-idle)" />
              </svg>
            </div>

            {/* B. Stepped 1-Bit Pixel TV Cabinet Casing */}
            <div className="relative w-full">
              {/* Hard 1-Bit Pixel Offset Drop Shadow */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2 translate-y-2 bg-[var(--fred-border)]"
                style={{
                  clipPath:
                    'polygon(0px 16px, 8px 16px, 8px 8px, 16px 8px, 16px 0px, calc(100% - 16px) 0px, calc(100% - 16px) 8px, calc(100% - 8px) 8px, calc(100% - 8px) 16px, 100% 16px, 100% calc(100% - 16px), calc(100% - 8px) calc(100% - 16px), calc(100% - 8px) calc(100% - 8px), calc(100% - 16px) calc(100% - 8px), calc(100% - 16px) 100%, 16px 100%, 16px calc(100% - 8px), 8px calc(100% - 8px), 8px calc(100% - 16px), 0px calc(100% - 16px))',
                }}
              />

              {/* Outer Pixel-Stepped Border Shell */}
              <div
                id="tv-cabinet-shell"
                className="relative w-full p-[8px] bg-[var(--fred-border)]"
                style={{
                  clipPath:
                    'polygon(0px 16px, 8px 16px, 8px 8px, 16px 8px, 16px 0px, calc(100% - 16px) 0px, calc(100% - 16px) 8px, calc(100% - 8px) 8px, calc(100% - 8px) 16px, 100% 16px, 100% calc(100% - 16px), calc(100% - 8px) calc(100% - 16px), calc(100% - 8px) calc(100% - 8px), calc(100% - 16px) calc(100% - 8px), calc(100% - 16px) 100%, 16px 100%, 16px calc(100% - 8px), 8px calc(100% - 8px), 8px calc(100% - 16px), 0px calc(100% - 16px))',
                }}
              >
                {/* Inner Pixel-Stepped Cabinet Surface */}
                <div
                  className="w-full bg-[var(--fred-surface)] overflow-hidden"
                  style={{
                    clipPath:
                      'polygon(0px 10px, 5px 10px, 5px 5px, 10px 5px, 10px 0px, calc(100% - 10px) 0px, calc(100% - 10px) 5px, calc(100% - 5px) 5px, calc(100% - 5px) 10px, 100% 10px, 100% calc(100% - 10px), calc(100% - 5px) calc(100% - 10px), calc(100% - 5px) calc(100% - 5px), calc(100% - 10px) calc(100% - 5px), calc(100% - 10px) 100%, 10px 100%, 10px calc(100% - 5px), 5px calc(100% - 5px), 5px calc(100% - 10px), 0px calc(100% - 10px))',
                  }}
                >
                  {/* Inner Two-Column TV Split (Left CRT Bay + Right Vertical Control Panel separated by a thick 1-bit pixel divider) */}
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* 1. LEFT SECTION: 1-Bit Dithered Bezel Bay & Stepped Pixel CRT Picture Tube */}
                    <div
                      className="md:col-span-9 p-4 sm:p-6 bg-[var(--fred-surface)] flex items-center justify-center relative"
                      style={{
                        backgroundImage:
                          'radial-gradient(var(--fred-pad-idle) 1.25px, transparent 1.25px)',
                        backgroundSize: '6px 6px',
                      }}
                    >
                      {/* Corner Pixel Rivets on Left CRT Bay */}
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-2.5 w-2 h-2 bg-[var(--fred-border)]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 right-2.5 w-2 h-2 bg-[var(--fred-border)]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 left-2.5 w-2 h-2 bg-[var(--fred-border)]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 right-2.5 w-2 h-2 bg-[var(--fred-border)]"
                      />

                      {/* Outer Stepped Pixel CRT Frame */}
                      <div
                        className="w-full p-[6px] bg-[var(--fred-border)]"
                        style={{
                          clipPath:
                            'polygon(0px 12px, 6px 12px, 6px 6px, 12px 6px, 12px 0px, calc(100% - 12px) 0px, calc(100% - 12px) 6px, calc(100% - 6px) 6px, calc(100% - 6px) 12px, 100% 12px, 100% calc(100% - 12px), calc(100% - 6px) calc(100% - 12px), calc(100% - 6px) calc(100% - 6px), calc(100% - 12px) calc(100% - 6px), calc(100% - 12px) 100%, 12px 100%, 12px calc(100% - 6px), 6px calc(100% - 6px), 6px calc(100% - 12px), 0px calc(100% - 12px))',
                        }}
                      >
                        {/* Inner Stepped Pixel CRT Screen */}
                        <div
                          id="tv-crt-screen"
                          data-tuner-state={tunerState}
                          className={`w-full min-h-[260px] sm:min-h-[300px] relative overflow-hidden flex flex-col justify-between p-4 sm:p-6 transition-colors duration-75 ${
                            isZapping
                              ? 'bg-[var(--fred-pad-spin)] text-[var(--fred-ink-light)]'
                              : 'bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]'
                          }`}
                          style={{
                            clipPath:
                              'polygon(0px 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0px, calc(100% - 8px) 0px, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0px calc(100% - 8px))',
                          }}
                        >
                          {/* Crisp 1-Bit Pixel Scanline & Phosphor Grid Overlay */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-25"
                            style={{
                              backgroundImage:
                                'repeating-linear-gradient(0deg, var(--fred-border) 0px, var(--fred-border) 2px, transparent 2px, transparent 4px)',
                            }}
                          />

                          {/* Pixelated Static Snow & Horizontal Interference Overlay during Zapping */}
                          {isZapping && (
                            <div
                              id="tv-crt-static-snow"
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 grid grid-cols-12 grid-rows-8 opacity-55"
                            >
                              {STATIC_SNOW_CELLS.concat(STATIC_SNOW_CELLS).map(
                                (cellIdx, idx) => {
                                  const isLit =
                                    (idx * 13 + staticFrameSeed * 7) % 3 === 0;
                                  const isMid =
                                    (idx * 17 + staticFrameSeed * 11) % 4 === 0;
                                  return (
                                    <div
                                      key={idx}
                                      style={{
                                        backgroundColor: isLit
                                          ? 'var(--fred-surface)'
                                          : isMid
                                            ? 'var(--fred-pad-hover)'
                                            : 'var(--fred-pad-winner)',
                                      }}
                                    />
                                  );
                                }
                              )}
                            </div>
                          )}

                          {/* Top CRT OSD Bar: Status Left + CH 02..99 Top-Right */}
                          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs">
                            <div className="flex items-center gap-2">
                              <span
                                id="tv-osd-status"
                                className={`px-2.5 py-1 border-2 font-pixel text-[10px] sm:text-xs tracking-wide border-[var(--fred-border)] shadow-[2px_2px_0px_var(--fred-border)] ${
                                  isZapping
                                    ? 'bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]'
                                    : lockBlinkStep % 2 === 1
                                      ? 'bg-[var(--fred-pad-hover)] text-[var(--fred-ink-dark)]'
                                      : 'bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]'
                                }`}
                              >
                                {isZapping
                                  ? '◌ BUSCANDO SEÑAL...'
                                  : tunerState === 'idle'
                                    ? '○ EN ESPERA'
                                    : '★ SEÑAL ENCONTRADA'}
                              </span>
                            </div>

                            {/* Top-Right OSD Channel Indicator: CH 02 through CH 99 */}
                            <span
                              id="tv-osd-channel"
                              className="px-3 py-1 border-2 font-pixel text-xs sm:text-sm tracking-wider bg-[var(--fred-surface)] text-[var(--fred-ink-dark)] border-[var(--fred-border)] shadow-[2px_2px_0px_var(--fred-border)]"
                            >
                              {currentChannelCode}
                            </span>
                          </div>

                          {/* Center CRT Viewport Content */}
                          <div className="relative z-10 my-auto py-3">
                            {tunerState === 'idle' ? (
                              <div className="text-center space-y-2 py-6">
                                <p className="font-pixel text-sm sm:text-base text-[var(--fred-ink-light)]">
                                  Presiona SINTONIZAR AL AZAR para buscar señal
                                </p>
                                <p className="font-mono-mac text-xs opacity-85">
                                  Usa el botón inferior o gira la perilla
                                  pixelada del televisor
                                </p>
                              </div>
                            ) : (
                              <div className="bg-[var(--fred-surface)] text-[var(--fred-ink-dark)] border-2 border-[var(--fred-border)] p-3.5 sm:p-4 shadow-[4px_4px_0px_var(--fred-border)] space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-[11px]">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="px-2 py-0.5 font-bold fred-tag-pill">
                                      {currentTunedVideo.topic}
                                    </span>
                                    <span className="px-2 py-0.5 font-bold fred-tag-pill">
                                      {currentTunedVideo.episodeNumber}
                                    </span>
                                  </div>
                                  <span className="font-bold px-2 py-0.5 fred-tag-pill">
                                    ▶ {currentTunedVideo.duration}
                                  </span>
                                </div>

                                <div className="flex items-start gap-3">
                                  <div className="p-2 border-2 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] shrink-0 hidden sm:block shadow-[2px_2px_0px_var(--fred-border)]">
                                    <SpritePreview
                                      spriteKey={currentTunedVideo.sprite}
                                      theme={theme}
                                      width={40}
                                      height={40}
                                      className="w-10 h-10"
                                    />
                                  </div>
                                  <div className="space-y-1 min-w-0">
                                    <h3
                                      id="tv-crt-video-title"
                                      className="font-pixel text-sm sm:text-base leading-snug text-[var(--fred-ink-dark)]"
                                    >
                                      {currentTunedVideo.title}
                                    </h3>
                                    <p className="text-xs leading-relaxed text-[var(--fred-ink-muted)] line-clamp-2">
                                      {currentTunedVideo.summary}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Bottom CRT Caption Bar */}
                          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] opacity-95">
                            <span>
                              {isZapping
                                ? 'SINTONIZANDO VHF/UHF 1-BIT...'
                                : `SEÑAL BLOQUEADA • ${currentTunedVideo.date.toUpperCase()}`}
                            </span>
                            <span>
                              {INITIAL_VIDEOS.length} CANALES
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2. RIGHT SECTION: Dedicated 1-Bit Pixel Control Panel Column (Separated by straight vertical rule) */}
                    <div className="md:col-span-3 border-t-[6px] md:border-t-0 md:border-l-[8px] border-[var(--fred-border)] bg-[var(--fred-surface)] p-4 sm:p-5 flex flex-row md:flex-col items-center justify-between md:justify-center gap-4 sm:gap-5">
                      {/* Two Horizontal Stepped-Pixel Oval/Pill Buttons Near the Top (Matching report_4950b9_revised.png) */}
                      <div className="flex flex-col gap-3.5 w-full max-w-[170px]">
                        {/* Top Stepped Pixel Oval Button 1: SONIDO: SÍ / NO */}
                        <div className="relative">
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 translate-x-[2px] translate-y-[2px] bg-[var(--fred-border)]"
                            style={{
                              clipPath:
                                'polygon(0px 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0px, calc(100% - 8px) 0px, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0px calc(100% - 8px))',
                            }}
                          />
                          <button
                            id="btn-tv-sound"
                            type="button"
                            onClick={handleToggleSound}
                            aria-pressed={soundEnabled}
                            title="Activar o silenciar efectos del sintonizador"
                            className={`relative w-full h-10 font-pixel text-[10px] px-2 flex items-center justify-center gap-1 cursor-pointer transition-transform active:translate-y-0.5 ${
                              soundEnabled
                                ? 'bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]'
                                : 'bg-[var(--fred-pad-idle)] text-[var(--fred-ink-dark)]'
                            }`}
                            style={{
                              clipPath:
                                'polygon(0px 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0px, calc(100% - 8px) 0px, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0px calc(100% - 8px))',
                            }}
                          >
                            <span>♪ SONIDO: {soundEnabled ? 'SÍ' : 'NO'}</span>
                          </button>
                        </div>

                        {/* Top Stepped Pixel Oval Button 2: BARAJAR */}
                        <div className="relative">
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 translate-x-[2px] translate-y-[2px] bg-[var(--fred-border)]"
                            style={{
                              clipPath:
                                'polygon(0px 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0px, calc(100% - 8px) 0px, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0px calc(100% - 8px))',
                            }}
                          />
                          <button
                            id="btn-tv-shuffle"
                            type="button"
                            disabled={isZapping}
                            onClick={handleTriggerZapping}
                            title="Barajar canal al azar"
                            className="relative w-full h-10 bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] font-pixel text-[10px] px-2 flex items-center justify-center gap-1 cursor-pointer disabled:opacity-55 transition-transform active:translate-y-0.5"
                            style={{
                              clipPath:
                                'polygon(0px 8px, 4px 8px, 4px 4px, 8px 4px, 8px 0px, calc(100% - 8px) 0px, calc(100% - 8px) 4px, calc(100% - 4px) 4px, calc(100% - 4px) 8px, 100% 8px, 100% calc(100% - 8px), calc(100% - 4px) calc(100% - 8px), calc(100% - 4px) calc(100% - 4px), calc(100% - 8px) calc(100% - 4px), calc(100% - 8px) 100%, 8px 100%, 8px calc(100% - 4px), 4px calc(100% - 4px), 4px calc(100% - 8px), 0px calc(100% - 8px))',
                            }}
                          >
                            <span>↻ BARAJAR</span>
                          </button>
                        </div>
                      </div>

                      {/* 1-Bit Pixel Speaker Grille Slots */}
                      <div
                        aria-hidden="true"
                        className="hidden md:grid grid-cols-6 gap-1.5 py-1"
                      >
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-2 h-1 bg-[var(--fred-border)] inline-block"
                          />
                        ))}
                      </div>

                      {/* Bottom Large 1-Bit Pixelated Circular Rotary Tuning Knob (24x24 Pixel Matrix SVG) */}
                      <div className="flex flex-col items-center gap-1.5">
                        <button
                          id="btn-tv-rotary-knob"
                          type="button"
                          disabled={isZapping}
                          onClick={handleTriggerZapping}
                          title="Girar perilla sintonizadora pixelada"
                          aria-label="Perilla circular sintonizadora de canales"
                          className="w-20 h-20 sm:w-24 sm:h-24 relative flex items-center justify-center cursor-pointer disabled:cursor-wait focus:outline-none select-none"
                          style={{
                            transform: `rotate(${Math.round(knobAngleDeg / 15) * 15}deg)`,
                            transition: isZapping
                              ? 'transform 65ms steps(2, end)'
                              : 'transform 160ms steps(4, end)',
                          }}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="w-full h-full"
                            shapeRendering="crispEdges"
                          >
                            {/* Outer Stepped 1-Bit Pixel Circle Border */}
                            <rect x="7" y="1" width="10" height="22" fill="var(--fred-border)" />
                            <rect x="5" y="2" width="14" height="20" fill="var(--fred-border)" />
                            <rect x="3" y="3" width="18" height="18" fill="var(--fred-border)" />
                            <rect x="2" y="5" width="20" height="14" fill="var(--fred-border)" />
                            <rect x="1" y="7" width="22" height="10" fill="var(--fred-border)" />

                            {/* Inner Dark Dial Fill */}
                            <rect x="8" y="3" width="8" height="18" fill="var(--fred-pad-winner)" />
                            <rect x="6" y="4" width="12" height="16" fill="var(--fred-pad-winner)" />
                            <rect x="4" y="6" width="16" height="12" fill="var(--fred-pad-winner)" />
                            <rect x="3" y="8" width="18" height="8" fill="var(--fred-pad-winner)" />

                            {/* Center Stepped Pixel Hub (Light Surface Circle matching report_4950b9_revised.png) */}
                            <rect x="10" y="8" width="4" height="8" fill="var(--fred-surface)" />
                            <rect x="9" y="9" width="6" height="6" fill="var(--fred-surface)" />
                            <rect x="8" y="10" width="8" height="4" fill="var(--fred-surface)" />

                            {/* Vertical Pixel Pointer Notch / Stem extending from center hub toward top rim */}
                            <rect x="11" y="3" width="2" height="6" fill="var(--fred-surface)" />
                          </svg>
                        </button>
                        <span className="font-pixel text-[9px] uppercase tracking-wider text-[var(--fred-ink-muted)]">
                          CANAL • {currentChannelCode}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* C. Two Stepped 1-Bit Pixel Angled Stub Feet / Legs at the Bottom (Matching report_4950b9_revised.png) */}
            <div
              id="tv-cabinet-feet"
              aria-hidden="true"
              className="w-4/5 flex items-start justify-between px-8 sm:px-14 -mt-[2px] select-none pointer-events-none"
            >
              {/* Left Staircase Pixel Foot */}
              <svg
                viewBox="0 0 14 10"
                className="w-12 sm:w-14 h-8 sm:h-9"
                shapeRendering="crispEdges"
              >
                <rect x="6" y="0" width="6" height="2" fill="var(--fred-border)" />
                <rect x="5" y="2" width="6" height="2" fill="var(--fred-border)" />
                <rect x="4" y="4" width="6" height="2" fill="var(--fred-border)" />
                <rect x="3" y="6" width="6" height="2" fill="var(--fred-border)" />
                <rect x="4" y="8" width="4" height="2" fill="var(--fred-border)" />
              </svg>

              {/* Right Staircase Pixel Foot */}
              <svg
                viewBox="0 0 14 10"
                className="w-12 sm:w-14 h-8 sm:h-9"
                shapeRendering="crispEdges"
              >
                <rect x="2" y="0" width="6" height="2" fill="var(--fred-border)" />
                <rect x="3" y="2" width="6" height="2" fill="var(--fred-border)" />
                <rect x="4" y="4" width="6" height="2" fill="var(--fred-border)" />
                <rect x="5" y="6" width="6" height="2" fill="var(--fred-border)" />
                <rect x="6" y="8" width="4" height="2" fill="var(--fred-border)" />
              </svg>
            </div>
          </div>

          {/* Under the TV: Primary Action Console */}
          <div className="max-w-3xl mx-auto pt-1 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center font-mono-mac">
            <button
              id="btn-sintonizar-azar"
              type="button"
              disabled={isZapping}
              onClick={handleTriggerZapping}
              className="sm:col-span-5 fred-btn-primary py-2.5 px-4 text-xs font-pixel tracking-wide flex items-center justify-center gap-2"
            >
              <span>
                {isZapping ? 'SINTONIZANDO...' : '▶ SINTONIZAR AL AZAR'}
              </span>
            </button>

            <button
              id="btn-tv-play-locked"
              type="button"
              disabled={!isLocked || isZapping}
              onClick={() => handleOpenVideo(currentTunedVideo)}
              className="sm:col-span-4 fred-btn-primary py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>▶ Reproducir video</span>
            </button>

            <div
              id="tv-archive-counter"
              className="sm:col-span-3 py-2 px-3 border-2 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] text-[var(--fred-ink-dark)] text-xs font-bold text-center shadow-[2px_2px_0px_var(--fred-border)]"
            >
              {INITIAL_VIDEOS.length} canales en el archivo
            </div>
          </div>
        </div>
      </section>

      {/* 3. EXISTING ARCHIVE GRID BELOW */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 pb-2.5 border-[var(--mac-border)]">
          <div className="flex items-center gap-2">
            <h3 className="font-pixel text-sm sm:text-base">
              Catálogo Completo de Episodios
            </h3>
            <span className="font-mono-mac text-xs text-[var(--mac-muted)]">
              ({filteredVideos.length} de {INITIAL_VIDEOS.length} videos)
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              id="input-search-videos"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar episodio o tema..."
              aria-label="Buscar episodio o tema"
              className="mac-input px-3 py-1 text-xs font-mono-mac w-full sm:w-56"
            />
          </div>
        </div>

        <div
          id="videos-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {filteredVideos.map((vid) => {
            const isSelected = activeVideo?.id === vid.id;
            const isTuned = isLocked && currentTunedVideo.id === vid.id;
            return (
              <article
                key={vid.id}
                onClick={() => handleOpenVideo(vid)}
                className={`mac-card p-5 flex flex-col justify-between gap-4 cursor-pointer ${
                  isSelected || isTuned ? 'ring-2 ring-[var(--mac-border)]' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Retro Thumbnail Box */}
                  <div className="mac-dither-box border-2 rounded p-4 flex items-center justify-between gap-3 border-[var(--mac-border)]">
                    <div className="flex items-center gap-3">
                      <div className="p-2 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                        <SpritePreview
                          spriteKey={vid.sprite}
                          theme={theme}
                          width={36}
                          height={36}
                          className="w-9 h-9"
                        />
                      </div>
                      <div className="font-mono-mac">
                        <span className="text-[11px] font-bold block">
                          {vid.episodeNumber}
                        </span>
                        <span className="text-[10px] text-[var(--mac-muted)]">
                          {vid.date}
                        </span>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 border rounded font-mono-mac text-xs font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                      ▶ {vid.duration}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                        {vid.topic}
                      </span>
                      <span className="font-mono-mac text-[10px] font-bold text-[var(--mac-muted)]">
                        {vid.chapters.length} capítulos
                      </span>
                    </div>
                    <h3 className="font-pixel text-sm sm:text-base leading-snug pt-0.5">
                      {vid.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--mac-muted)]">
                      {vid.summary}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-dashed flex items-center justify-between font-mono-mac text-xs border-[var(--mac-border)]">
                  <span className="text-[11px] text-[var(--mac-muted)]">
                    QuickTime • Audio + Notas
                  </span>
                  <span className="font-bold underline">
                    Reproducir video →
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
