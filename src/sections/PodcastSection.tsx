import React, { useState, useMemo, useEffect } from 'react';
import {
  INITIAL_PODCASTS,
  PODCAST_CATEGORIES,
  PodcastCategory,
  PodcastEpisodeItem,
  SECTION_META,
} from '../data/blogContent';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface PodcastSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

const WAVEFORM_BAR_HEIGHTS = [
  28, 52, 74, 40, 88, 62, 34, 92, 70, 46, 80, 56, 38, 86, 64, 44, 76, 50, 90,
  58, 36, 72, 48, 66,
];

export const PodcastSection: React.FC<PodcastSectionProps> = ({
  hidden = false,
  theme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | PodcastCategory
  >('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeEpisode, setActiveEpisode] = useState<PodcastEpisodeItem | null>(
    null
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(18);

  // Featured latest episode (marked isNew: true)
  const featuredEpisode = useMemo(
    () => INITIAL_PODCASTS.find((ep) => ep.isNew) || INITIAL_PODCASTS[0],
    []
  );

  // Filtered episode list
  const filteredEpisodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_PODCASTS.filter((ep) => {
      const matchesCat =
        selectedCategory === 'Todos' || ep.category === selectedCategory;
      const matchesQuery =
        !q ||
        ep.title.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        ep.episodeNumber.toLowerCase().includes(q) ||
        ep.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  // Simulate playback progress while playing
  useEffect(() => {
    if (!isPlaying || !activeEpisode) return;
    const interval = setInterval(() => {
      setProgressPct((prev) => (prev >= 100 ? 0 : prev + 4));
    }, 550);
    return () => clearInterval(interval);
  }, [isPlaying, activeEpisode]);

  const handleListenEpisode = (episode: PodcastEpisodeItem) => {
    setActiveEpisode(episode);
    setProgressPct(18);
    setIsPlaying(true);
  };

  const handleClosePlayer = () => {
    setIsPlaying(false);
    setActiveEpisode(null);
  };

  return (
    <div
      id="section-podcast"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.podcast.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              Frecuencia Antena • {INITIAL_PODCASTS.length} episodios en archivo
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Podcast</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Episodios, conversaciones y cápsulas de audio de antena
          </p>
        </div>

        {/* Category Filter Chips */}
        <div
          id="podcast-category-filters"
          className="flex flex-wrap items-center gap-1.5 pt-1"
        >
          {PODCAST_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                data-podcast-category={category}
                onClick={() => setSelectedCategory(category)}
                className={`mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold ${
                  isActive ? 'mac-chip-active' : ''
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1-Bit Macintosh Audio Preview Card / Modal */}
      {activeEpisode && (
        <section
          id="podcast-player-modal"
          aria-label="Reproductor de Podcast 1-Bit"
          className="fred-console-frame rounded-md overflow-hidden"
        >
          <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
            <button
              id="btn-close-podcast-player"
              type="button"
              onClick={handleClosePlayer}
              className="fred-btn-secondary px-2.5 py-0.5 text-[11px] font-mono-mac font-bold"
            >
              ✕ Cerrar reproductor
            </button>
            <span className="fred-title-pill px-2.5 py-0.5 text-[11px] font-mono-mac font-bold rounded-sm truncate">
              SoundManager_1Bit — {activeEpisode.episodeNumber}.snd
            </span>
            <div className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>

          <div className="p-5 sm:p-6 space-y-5 bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]">
            {/* Top Status & Episode Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 font-mono-mac text-xs border-[var(--fred-border)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-sm font-pixel text-[10px] theme-badge-dark border">
                  {activeEpisode.episodeNumber}
                </span>
                {activeEpisode.isNew && (
                  <span className="px-2 py-0.5 rounded-sm font-pixel text-[10px] theme-badge-dark border">
                    ★ NUEVO
                  </span>
                )}
                <span className="px-2 py-0.5 rounded font-bold fred-tag-pill">
                  {activeEpisode.category}
                </span>
              </div>
              <span className="font-bold text-[11px]">
                {isPlaying ? '▶ REPRODUCIENDO AUDIO' : '❚❚ EN PAUSA'} •{' '}
                {activeEpisode.duration}
              </span>
            </div>

            {/* Main Audio Deck Display */}
            <div className="fred-result-card rounded-md p-4 sm:p-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-md shrink-0 fred-tag-pill">
                  <SpritePreview
                    spriteKey={activeEpisode.sprite}
                    theme={theme}
                    width={44}
                    height={44}
                    className="w-11 h-11"
                  />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[11px] text-[var(--fred-ink-muted)]">
                    <span>{activeEpisode.originalDateLabel}</span>
                    <span>•</span>
                    <span>Duración: {activeEpisode.duration}</span>
                  </div>
                  <h3
                    id="podcast-player-title"
                    className="font-pixel text-sm sm:text-lg leading-snug text-[var(--fred-ink-dark)]"
                  >
                    {activeEpisode.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-muted)]">
                    {activeEpisode.summary}
                  </p>
                </div>
              </div>

              {/* 1-Bit Stepped Pixel Waveform & Transport Bar */}
              <div className="p-3 border-2 rounded-md space-y-3 border-[var(--fred-border)] bg-[var(--fred-surface)]">
                {/* 1-Bit Oscilloscope / Waveform Bars */}
                <div
                  className="h-10 px-2 py-1 border rounded flex items-end justify-between gap-1 border-[var(--fred-border)] bg-[var(--fred-pad-idle)]"
                  aria-hidden="true"
                >
                  {WAVEFORM_BAR_HEIGHTS.map((baseH, idx) => {
                    const barThreshold =
                      ((idx + 1) / WAVEFORM_BAR_HEIGHTS.length) * 100;
                    const isPlayed = progressPct >= barThreshold;
                    const animatedH = isPlaying
                      ? Math.max(
                          20,
                          Math.min(
                            96,
                            baseH + (((idx + Math.round(progressPct)) % 3) - 1) * 14
                          )
                        )
                      : baseH;
                    return (
                      <div
                        key={idx}
                        className="flex-1 transition-all duration-150"
                        style={{
                          height: `${animatedH}%`,
                          backgroundColor: isPlayed
                            ? 'var(--theme-badge-bg)'
                            : 'var(--fred-pad-dither)',
                        }}
                      />
                    );
                  })}
                </div>

                {/* Play/Pause Transport + Monochromatic Progress Track */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 font-mono-mac text-xs">
                  <button
                    id="btn-podcast-toggle-play"
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="fred-btn-primary px-3.5 py-1.5 text-xs font-bold shrink-0"
                  >
                    {isPlaying ? '❚❚ Pausar' : '▶ Reproducir'}
                  </button>

                  <div
                    className="flex-1 mac-progress-track cursor-pointer"
                    title="Haz clic para avanzar en la cápsula de audio"
                    onClick={() =>
                      setProgressPct((prev) => (prev >= 90 ? 15 : prev + 20))
                    }
                  >
                    <div
                      id="podcast-progress-fill"
                      className="mac-progress-fill"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <span className="text-[11px] font-bold shrink-0 text-[var(--fred-ink-dark)]">
                    {progressPct}% • {activeEpisode.duration}
                  </span>
                </div>
              </div>

              {/* Episode Show Notes / Timestamps */}
              <div className="space-y-1.5 pt-1 font-mono-mac text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider block text-[var(--fred-ink-muted)]">
                  Notas y momentos del episodio:
                </span>
                <ul className="space-y-1">
                  {activeEpisode.showNotes.map((note, idx) => (
                    <li
                      key={idx}
                      className="px-2.5 py-1.5 border rounded text-[11px] border-[var(--fred-border)] bg-[var(--fred-surface)]"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Latest Episode Banner (Exclusive "★ NUEVO" Badge) */}
      <section
        id="podcast-nuevo-highlight"
        aria-label="Episodio de podcast más reciente"
        className="fred-console-frame rounded-md overflow-hidden relative"
      >
        <div className="px-3.5 py-2 border-b-2 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-[var(--fred-border)] bg-[var(--fred-pad-idle)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              id="bandera-podcast-nuevo"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 rounded-sm font-pixel text-[11px] tracking-wide theme-badge-dark shadow-[2px_2px_0px_var(--fred-border)]"
            >
              <span aria-hidden="true">★</span>
              <span>NUEVO</span>
            </div>
            <span className="font-bold text-[var(--fred-ink-dark)]">
              Episodio más reciente en Antena ({featuredEpisode.episodeNumber})
            </span>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded fred-tag-pill">
            ♪ {featuredEpisode.duration} • {featuredEpisode.category}
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[var(--fred-surface)]">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="p-3 rounded-md shrink-0 hidden sm:flex flex-col items-center gap-1.5 fred-tag-pill">
              <SpritePreview
                spriteKey={featuredEpisode.sprite}
                theme={theme}
                width={44}
                height={44}
                className="w-11 h-11"
              />
              <span className="font-pixel text-[10px] px-1.5 py-0.5 rounded-sm theme-badge-dark">
                {featuredEpisode.episodeNumber}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono-mac text-xs">
                <span className="font-bold px-2 py-0.5 rounded fred-tag-pill">
                  {featuredEpisode.episodeNumber}
                </span>
                <span className="font-bold underline text-[var(--fred-ink-dark)]">
                  {featuredEpisode.category}
                </span>
                <span className="text-[var(--fred-ink-muted)]">•</span>
                <span className="text-[11px] text-[var(--fred-ink-muted)]">
                  {featuredEpisode.originalDateLabel}
                </span>
              </div>

              <h3 className="font-pixel text-base sm:text-xl leading-snug text-[var(--fred-ink-dark)]">
                {featuredEpisode.title}
              </h3>

              <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-muted)]">
                {featuredEpisode.summary}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-stretch sm:items-end justify-between gap-2.5 shrink-0">
            <button
              id="btn-listen-featured-podcast"
              type="button"
              onClick={() => handleListenEpisode(featuredEpisode)}
              className="fred-btn-primary px-4 py-2.5 text-xs font-mono-mac font-bold"
            >
              ▶ Escuchar episodio ({featuredEpisode.duration})
            </button>
          </div>
        </div>
      </section>

      {/* Episode Archive Explorer */}
      <section
        id="podcast-archive-explorer"
        aria-label="Archivo de episodios de podcast"
        className="space-y-4 pt-1"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 pb-3 border-[var(--mac-border)]">
          <div>
            <span className="font-mono-mac text-[10px] uppercase font-bold opacity-75 block">
              Fonoteca de Antena · Grabaciones y charlas
            </span>
            <h3 className="font-pixel text-base sm:text-lg">
              Archivo de Episodios ({filteredEpisodes.length})
            </h3>
          </div>

          <div className="w-full sm:w-64 shrink-0">
            <input
              id="podcast-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar episodio o tema..."
              aria-label="Buscar episodio de podcast"
              className="w-full px-3 py-1.5 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
            />
          </div>
        </div>

        {filteredEpisodes.length === 0 ? (
          <div className="p-8 border-2 rounded-md text-center font-mono-mac text-xs space-y-2 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
            <p className="font-bold">
              No encontramos episodios con ese filtro o búsqueda.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="mac-btn px-3 py-1.5 text-[11px] font-semibold"
            >
              Ver todos los episodios
            </button>
          </div>
        ) : (
          <div
            id="podcast-episodes-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredEpisodes.map((episode) => {
              const isCurrentlyActive = activeEpisode?.id === episode.id;
              return (
                <article
                  key={episode.id}
                  data-podcast-id={episode.id}
                  className="p-4 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
                >
                  <div className="space-y-3">
                    {/* Top Metadata Bar: Episode Number + Category + Exclusive NUEVO badge only on latest */}
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 border rounded font-pixel text-[10px] theme-badge-dark">
                          {episode.episodeNumber}
                        </span>
                        {episode.isNew && (
                          <span className="px-2 py-0.5 border rounded font-pixel text-[10px] theme-badge-dark">
                            ★ NUEVO
                          </span>
                        )}
                        <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                          {episode.category}
                        </span>
                      </div>
                      <span className="font-bold">♪ {episode.duration}</span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-pixel text-sm sm:text-base leading-snug">
                        {episode.title}
                      </h4>
                      <div className="p-1.5 border rounded shrink-0 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                        <SpritePreview
                          spriteKey={episode.sprite}
                          theme={theme}
                          width={28}
                          height={28}
                          className="w-7 h-7"
                        />
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--mac-muted)]">
                      {episode.summary}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t flex items-center justify-between gap-2 border-[var(--mac-border)]">
                    <span className="font-mono-mac text-[11px] opacity-75 truncate">
                      {episode.originalDateLabel}
                    </span>
                    <button
                      type="button"
                      data-listen-episode={episode.id}
                      onClick={() => handleListenEpisode(episode)}
                      className="mac-btn-primary px-3 py-1.5 text-xs font-mono-mac font-bold shrink-0"
                    >
                      {isCurrentlyActive && isPlaying
                        ? '❚❚ Escuchando...'
                        : '▶ Escuchar episodio'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
