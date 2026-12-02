import React, { useState, useMemo, useEffect } from 'react';
import {
  INITIAL_VIDEOS,
  SECTION_META,
  VideoEpisodeItem,
} from '../data/blogContent';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface VideosSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

const VIDEO_TOPICS: ('Todos' | VideoEpisodeItem['topic'])[] = [
  'Todos',
  'Paseos y Parques',
  'Lecturas en Banca',
  'Bitácora Macintosh',
];

export const VideosSection: React.FC<VideosSectionProps> = ({
  hidden = false,
  theme,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<
    'Todos' | VideoEpisodeItem['topic']
  >('Todos');
  const [activeVideo, setActiveVideo] = useState<VideoEpisodeItem | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(25);

  const filteredVideos = useMemo(() => {
    if (selectedTopic === 'Todos') return INITIAL_VIDEOS;
    return INITIAL_VIDEOS.filter((v) => v.topic === selectedTopic);
  }, [selectedTopic]);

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
          <h2 className="font-pixel text-xl sm:text-2xl">Trailers y Videos</h2>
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

      {/* Video Cards Grid */}
      <div id="videos-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredVideos.map((video) => (
          <article
            key={video.id}
            className="border-2 rounded-md overflow-hidden flex flex-col justify-between border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
          >
            <div>
              {/* QuickTime Media Thumbnail Box */}
              <div className="mac-dither-box p-4 border-b-2 flex items-center justify-between gap-3 border-[var(--mac-border)]">
                <div className="flex items-center gap-3">
                  <div className="p-2 border-2 rounded-md border-[var(--mac-border)] bg-[var(--mac-surface)]">
                    <SpritePreview
                      spriteKey={video.sprite}
                      theme={theme}
                      width={36}
                      height={36}
                      className="w-9 h-9"
                    />
                  </div>
                  <div className="font-mono-mac">
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                      {video.episodeNumber}
                    </span>
                    <p className="text-[11px] font-semibold mt-1 opacity-80">
                      {video.date}
                    </p>
                  </div>
                </div>
                <span className="font-mono-mac text-xs font-bold px-2 py-1 border-2 rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                  ▶ {video.duration}
                </span>
              </div>

              <div className="p-4 space-y-2.5">
                <span className="inline-block font-mono-mac text-[10px] font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                  {video.topic}
                </span>
                <h3 className="font-pixel text-sm sm:text-base leading-snug">
                  {video.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--mac-muted)]">
                  {video.summary}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
              <span className="font-mono-mac text-[11px] opacity-75">
                {video.chapters.length} capítulos
              </span>
              <button
                type="button"
                onClick={() => handleOpenVideo(video)}
                className="mac-btn-primary px-3.5 py-1.5 text-xs font-mono-mac font-semibold"
              >
                ▶ Reproducir video
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
