import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  ARTICLE_CATEGORIES,
  ArticleCategory,
  ArticleItem,
  ArticleSortMode,
  filterAndSortArticles,
  getRelatedArticles,
  INITIAL_ARTICLES,
  ReadingTimeFilter,
  SECTION_META,
  selectFabulosoFredBatch,
} from '../data/blogContent';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { FabulosoFredSoundEngine } from '../utils/audio';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface ApuntesSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

const READING_TIME_OPTIONS: { key: ReadingTimeFilter; label: string }[] = [
  { key: 'all', label: 'Cualquier duración' },
  { key: 'fast', label: 'Relámpago 2-3 min' },
  { key: 'coffee', label: 'Pausa de café 4-6 min' },
  { key: 'deep', label: 'A fondo 7+ min' },
];

const SORT_OPTIONS: { key: ArticleSortMode; label: string }[] = [
  { key: 'discovery', label: 'Descubrimiento' },
  { key: 'shortest', label: 'Más breves' },
  { key: 'recent', label: 'Recientes' },
];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const ApuntesSection: React.FC<ApuntesSectionProps> = ({
  hidden = false,
  theme,
}) => {
  // Track read articles in localStorage to prioritize unread in Fabuloso Fred
  const [readArticleIds, setReadArticleIds] = useLocalStorage<string[]>(
    'antena_blog_read_articles',
    []
  );

  // Zone 3: Archivo Perenne filter & sort states
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | ArticleCategory
  >('Todos');
  const [readingTimeFilter, setReadingTimeFilter] =
    useState<ReadingTimeFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<ArticleSortMode>('discovery');

  // Active article opened in the full Macintosh Reader modal
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);

  // Zone 2: Fabuloso Fred 12-Pad Roulette states
  const [batchSeed, setBatchSeed] = useState<number>(1);
  const [batchNumber, setBatchNumber] = useState<number>(1);
  const [isShufflingDeck, setIsShufflingDeck] = useState<boolean>(false);
  const [activePadIndex, setActivePadIndex] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [isCelebrating, setIsCelebrating] = useState<boolean>(false);
  const [flashVisible, setFlashVisible] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const soundEngineRef = useRef<FabulosoFredSoundEngine | null>(null);
  const spinTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fredConsoleRef = useRef<HTMLDivElement | null>(null);

  // Featured monthly article ("Recién salido del horno")
  const featuredMonthlyArticle = useMemo(
    () =>
      INITIAL_ARTICLES.find((a) => a.isFeaturedNew) || INITIAL_ARTICLES[0],
    []
  );

  // Current 12-pad batch for Fabuloso Fred
  const fredPads = useMemo(
    () =>
      selectFabulosoFredBatch(INITIAL_ARTICLES, readArticleIds, batchSeed),
    [readArticleIds, batchSeed]
  );

  const selectedFredArticle =
    fredPads[activePadIndex] || fredPads[0] || INITIAL_ARTICLES[0];

  // Filtered and sorted articles for Zone 3: Archivo Perenne
  const filteredArticles = useMemo(
    () =>
      filterAndSortArticles(INITIAL_ARTICLES, {
        category: selectedCategory,
        readingTimeFilter,
        searchQuery,
        sortMode,
      }),
    [selectedCategory, readingTimeFilter, searchQuery, sortMode]
  );

  const clearSpinTimers = useCallback(() => {
    spinTimersRef.current.forEach((t) => clearTimeout(t));
    spinTimersRef.current = [];
  }, []);

  useEffect(() => {
    soundEngineRef.current = new FabulosoFredSoundEngine();
    return () => {
      clearSpinTimers();
      if (soundEngineRef.current) {
        soundEngineRef.current.dispose();
        soundEngineRef.current = null;
      }
    };
  }, [clearSpinTimers]);

  const handleOpenArticle = useCallback(
    (article: ArticleItem) => {
      setActiveArticle(article);
      setReadArticleIds((prev) =>
        prev.includes(article.id) ? prev : [...prev, article.id]
      );
    },
    [setReadArticleIds]
  );

  // Fabuloso Fred: Shuffle 12-article batch from the 24-article pool
  const handleShuffleDeck = useCallback(() => {
    if (isSpinning) return;
    clearSpinTimers();
    setIsCelebrating(false);
    setFlashVisible(true);
    setIsShufflingDeck(true);

    if (soundEnabled && soundEngineRef.current) {
      soundEngineRef.current.playShuffleChirp();
    }

    setBatchSeed((prev) => prev + Math.floor(Math.random() * 97) + 13);
    setBatchNumber((prev) => (prev % 2) + 1);
    setActivePadIndex(0);

    const t = setTimeout(() => {
      setIsShufflingDeck(false);
    }, 260);
    spinTimersRef.current.push(t);
  }, [isSpinning, clearSpinTimers, soundEnabled]);

  // Fabuloso Fred: Spin Roulette (JUGAR)
  const handlePlayRoulette = useCallback(() => {
    if (isSpinning || fredPads.length === 0) return;
    clearSpinTimers();

    const targetWinner = Math.floor(Math.random() * fredPads.length);

    // Respect prefers-reduced-motion with instant highlight
    if (prefersReducedMotion()) {
      setActivePadIndex(targetWinner);
      setIsCelebrating(true);
      setFlashVisible(true);
      if (soundEnabled && soundEngineRef.current) {
        soundEngineRef.current.playVictoryChime();
      }
      return;
    }

    setIsSpinning(true);
    setIsCelebrating(false);
    setFlashVisible(true);

    // Classic 1980s tabletop chase pattern: 18 steps smoothly decelerating over ~2.1s
    const totalSteps = 18;
    const sequence: number[] = [];
    let current = activePadIndex;

    for (let i = 0; i < totalSteps - 1; i++) {
      // Semi-random jump that never repeats the exact same pad twice in a row
      const stepJump = (i % 3 === 0 ? 1 : (Math.floor(Math.random() * 4) + 1));
      current = (current + stepJump) % fredPads.length;
      if (i === totalSteps - 2 && current === targetWinner) {
        current = (current + 1) % fredPads.length;
      }
      sequence.push(current);
    }
    sequence.push(targetWinner);

    let elapsed = 0;
    sequence.forEach((padIdx, stepIndex) => {
      // Smooth ease-out curve from 45ms per step up to 240ms on final steps
      const progress = stepIndex / (totalSteps - 1);
      const stepDelay = Math.round(45 + Math.pow(progress, 2.2) * 195);
      elapsed += stepDelay;

      const stepTimer = setTimeout(() => {
        setActivePadIndex(padIdx);
        if (soundEnabled && soundEngineRef.current) {
          soundEngineRef.current.playPadBeep(padIdx);
        }

        // Last step: trigger 3 celebratory flashes + victory chime
        if (stepIndex === totalSteps - 1) {
          setIsSpinning(false);
          setIsCelebrating(true);
          if (soundEnabled && soundEngineRef.current) {
            soundEngineRef.current.playVictoryChime();
          }

          // Flash 3 times
          [140, 280, 420, 560, 700, 840].forEach((flashOffset, fIdx) => {
            const ft = setTimeout(() => {
              setFlashVisible(fIdx % 2 === 1);
            }, flashOffset);
            spinTimersRef.current.push(ft);
          });
        }
      }, elapsed);

      spinTimersRef.current.push(stepTimer);
    });
  }, [isSpinning, fredPads, clearSpinTimers, activePadIndex, soundEnabled]);

  const handleDirectPadClick = (index: number) => {
    if (isSpinning) return;
    clearSpinTimers();
    setActivePadIndex(index);
    setIsCelebrating(false);
    setFlashVisible(true);
    if (soundEnabled && soundEngineRef.current) {
      soundEngineRef.current.playPadBeep(index);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && soundEngineRef.current) {
      soundEngineRef.current.playPadBeep(activePadIndex);
    }
  };

  const handleReturnAndSpinFred = () => {
    setActiveArticle(null);
    setTimeout(() => {
      if (fredConsoleRef.current) {
        fredConsoleRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      handlePlayRoulette();
    }, 80);
  };

  const relatedArticles = useMemo(
    () =>
      activeArticle ? getRelatedArticles(activeArticle, INITIAL_ARTICLES) : [],
    [activeArticle]
  );

  return (
    <div
      id="section-apuntes"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-7`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.apuntes.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              {INITIAL_ARTICLES.length} apuntes perennes en archivo
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Apuntes</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí nuestros artículos y notas de tu interés
          </p>
        </div>
      </div>

      {/* Classic Macintosh Full Article Reader View */}
      {activeArticle ? (
        <article
          id="apuntes-reader-modal"
          className="border-2 rounded-md overflow-hidden border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
        >
          <div className="mac-titlebar px-3 py-1.5 flex items-center justify-between">
            <button
              id="btn-close-article"
              type="button"
              onClick={() => setActiveArticle(null)}
              className="mac-btn px-2.5 py-0.5 text-[11px] font-mono-mac font-bold"
            >
              ← Volver a Apuntes
            </button>
            <span className="mac-title-pill px-2.5 py-0.5 text-[11px] font-mono-mac font-bold rounded-sm truncate max-w-xs">
              {activeArticle.slug}.doc
            </span>
            <div className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>

          <div className="p-5 sm:p-8 space-y-6 bg-[var(--mac-surface)]">
            {/* Metadata Header with Nostalgic Original Year Stamp */}
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-b pb-3 border-[var(--mac-border)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                  {activeArticle.category}
                </span>
                <span className="px-2 py-0.5 border rounded text-[11px] border-[var(--mac-border)]">
                  {activeArticle.readingTime}
                </span>
              </div>
              <span
                id="reader-nostalgic-stamp"
                className="text-[11px] italic opacity-80"
              >
                {activeArticle.originalDateLabel}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 border-2 rounded-md shrink-0 hidden sm:block border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                <SpritePreview
                  spriteKey={activeArticle.sprite}
                  theme={theme}
                  width={44}
                  height={44}
                  className="w-11 h-11"
                />
              </div>
              <div className="space-y-2.5">
                <h3 className="font-pixel text-lg sm:text-2xl leading-snug">
                  {activeArticle.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[var(--mac-muted)]">
                  {activeArticle.excerpt}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-mac text-[10px] px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Article Paragraphs */}
            <div className="border-t-2 pt-5 space-y-4 text-sm sm:text-base leading-relaxed border-[var(--mac-border)]">
              {activeArticle.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* "Siguiente parada" Footer with 2 Related Articles + Fabuloso Fred Spin CTA */}
            <div className="border-t-2 pt-5 space-y-4 border-[var(--mac-border)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono-mac text-[10px] uppercase font-bold opacity-75 block">
                    Continuar explorando el archivo
                  </span>
                  <h4 className="font-pixel text-sm sm:text-base">
                    Siguiente parada sugerida
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    id="btn-reader-spin-fred"
                    type="button"
                    onClick={handleReturnAndSpinFred}
                    className="mac-btn-primary px-3.5 py-2 text-xs font-mono-mac font-bold"
                  >
                    🎲 Volver a girar Fabuloso Fred
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="mac-btn px-3 py-2 text-xs font-mono-mac font-semibold"
                  >
                    Cerrar lectura
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => handleOpenArticle(rel)}
                    className="mac-btn p-3.5 text-left flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 font-mono-mac text-[10px]">
                        <span className="font-bold">{rel.category}</span>
                        <span>{rel.readingTime}</span>
                      </div>
                      <p className="font-pixel text-xs leading-snug">
                        {rel.title}
                      </p>
                    </div>
                    <span className="font-mono-mac text-[10px] font-bold underline underline-offset-4">
                      Abrir este apunte →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </article>
      ) : (
        <>
          {/* ZONE 1: Destacado del mes ("Recién salido del horno") */}
          <section
            id="apuntes-featured-monthly"
            aria-label="Destacado del mes"
            className="border-2 rounded-md overflow-hidden border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
          >
            <div className="px-3.5 py-1.5 border-b-2 flex items-center justify-between font-mono-mac text-xs font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-sm text-[10px] uppercase border theme-badge-dark">
                  Nuevo
                </span>
                <span>Destacado del mes · Recién salido del horno</span>
              </div>
              <span className="text-[11px] opacity-75">
                {featuredMonthlyArticle.readingTime}
              </span>
            </div>

            <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 max-w-3xl">
                <div className="p-2 border-2 rounded-md shrink-0 hidden sm:block border-[var(--mac-border)] bg-[var(--mac-surface)]">
                  <SpritePreview
                    spriteKey={featuredMonthlyArticle.sprite}
                    theme={theme}
                    width={36}
                    height={36}
                    className="w-9 h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[11px]">
                    <span className="font-bold underline">
                      {featuredMonthlyArticle.category}
                    </span>
                    <span>•</span>
                    <span>Edición mensual vigente</span>
                  </div>
                  <h3 className="font-pixel text-base sm:text-lg leading-snug">
                    {featuredMonthlyArticle.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--mac-muted)]">
                    {featuredMonthlyArticle.excerpt}
                  </p>
                </div>
              </div>

              <button
                id="btn-read-featured-monthly"
                type="button"
                onClick={() => handleOpenArticle(featuredMonthlyArticle)}
                className="mac-btn-primary px-4 py-2.5 text-xs font-mono-mac font-bold shrink-0 self-start md:self-center"
              >
                Leer destacado →
              </button>
            </div>
          </section>

          {/* ZONE 2: Signature Feature — "Ruleta Fabuloso Fred" (Interactive 12-Pad Article Roulette) */}
          <section
            ref={fredConsoleRef}
            id="fabuloso-fred-window"
            aria-label="Fabuloso Fred Archivo al Azar"
            className="fred-console-frame rounded-md overflow-hidden"
          >
            <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
              <div
                className="w-3.5 h-3.5 border-2 rounded-sm shrink-0 bg-[var(--fred-surface)] border-[var(--fred-border)]"
                aria-hidden="true"
              />
              <span className="fred-title-pill px-3 py-0.5 text-xs font-mono-mac font-bold rounded-sm">
                Fabuloso Fred · Archivo al Azar
              </span>
              <div className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {/* Top Console Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-[var(--fred-border)]">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-xs sm:text-sm text-[var(--fred-ink-dark)]">
                      CONSOLA DE DESCUBRIMIENTO (12 BOTONES)
                    </span>
                    {isCelebrating && (
                      <span className="font-mono-mac text-[10px] font-bold px-2 py-0.5 border rounded bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] border-[var(--fred-border)]">
                        ★ ¡APUNTE ELEGIDO!
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--fred-ink-muted)]">
                    Pulsa <strong>JUGAR</strong> para girar la ruleta electrónica o haz clic en cualquier casilla del tablero.
                  </p>
                </div>

                <span
                  id="fred-batch-indicator"
                  className="font-mono-mac text-[11px] font-bold px-2.5 py-1 rounded fred-tag-pill"
                >
                  Lote 12 de {INITIAL_ARTICLES.length} apuntes (Mazo #{batchNumber})
                </span>
              </div>

              {/* Console Grid (Left 7 cols) + "Selección del destino" Preview Panel (Right 5 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* 3x4 Grid of 12 Textured Square Pads + 3 Console Control Buttons */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                  <div
                    id="fabuloso-fred-grid"
                    className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 transition-opacity duration-200 ${
                      isShufflingDeck ? 'opacity-50' : 'opacity-100'
                    }`}
                  >
                    {fredPads.map((article, idx) => {
                      const padNumber = String(idx + 1).padStart(2, '0');
                      const isActivePad = idx === activePadIndex;
                      const isSpinActive = isActivePad && isSpinning;
                      const isWinnerActive =
                        isActivePad && !isSpinning && flashVisible;
                      const isLit = isSpinActive || isWinnerActive;
                      const isRead = readArticleIds.includes(article.id);

                      return (
                        <button
                          key={article.id}
                          type="button"
                          data-fred-pad={padNumber}
                          data-fred-state={
                            isWinnerActive
                              ? 'winner'
                              : isSpinActive
                                ? 'spinning'
                                : 'idle'
                          }
                          title={`${padNumber}. ${article.title} (${article.readingTime})`}
                          onClick={() => handleDirectPadClick(idx)}
                          className={`fred-pad p-2 min-h-[96px] flex flex-col justify-between text-left relative select-none ${
                            isWinnerActive
                              ? 'fred-pad-winning'
                              : isSpinActive
                                ? 'fred-pad-spinning'
                                : 'fred-pad-idle'
                          }`}
                        >
                          <div
                            className={`w-full flex items-center justify-between gap-1 font-mono-mac px-1.5 py-1 rounded-sm ${
                              isWinnerActive
                                ? 'border border-[var(--fred-ink-light)] bg-[var(--fred-pad-winner)]'
                                : isSpinActive
                                  ? 'border border-[var(--fred-ink-light)] bg-[var(--fred-pad-spin)]'
                                  : 'fred-pad-header-dither'
                            }`}
                          >
                            <span
                              className={`text-xs font-pixel px-1.5 py-0.5 border rounded-sm ${
                                isLit
                                  ? 'bg-[var(--fred-ink-light)] text-[var(--fred-pad-winner)] border-[var(--fred-ink-light)]'
                                  : 'bg-[var(--fred-surface)] text-[var(--fred-ink-dark)] border-[var(--fred-border)]'
                              }`}
                            >
                              {padNumber}
                            </span>
                            {isWinnerActive ? (
                              <span className="fred-winner-badge text-[9px] font-pixel px-1 py-0.5 rounded-sm uppercase tracking-tight">
                                ELEGIDO
                              </span>
                            ) : (
                              <span
                                className={`text-[10px] font-bold px-1 rounded-sm truncate ${
                                  isLit
                                    ? 'text-[var(--fred-ink-light)]'
                                    : 'bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]'
                                }`}
                              >
                                {article.readingMinutes}m {isRead ? '✓' : ''}
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 px-0.5 space-y-0.5">
                            <div className="flex items-center justify-between gap-1 font-mono-mac text-[9px] uppercase font-bold tracking-wider">
                              <span
                                className={`truncate ${
                                  isLit
                                    ? 'text-[var(--fred-ink-light)] opacity-90'
                                    : 'text-[var(--fred-ink-muted)]'
                                }`}
                              >
                                {article.category}
                              </span>
                              {isWinnerActive && (
                                <span className="text-[9px] text-[var(--fred-ink-light)] opacity-90 shrink-0">
                                  {article.readingMinutes}m
                                </span>
                              )}
                            </div>
                            <p
                              className={`font-mono-mac text-[11px] font-bold leading-tight line-clamp-2 ${
                                isLit
                                  ? 'text-[var(--fred-ink-light)]'
                                  : 'text-[var(--fred-ink-dark)]'
                              }`}
                            >
                              {article.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 3 Classic Console Control Buttons at the Bottom */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 font-mono-mac">
                    <button
                      id="btn-fred-play"
                      type="button"
                      disabled={isSpinning}
                      onClick={handlePlayRoulette}
                      className="fred-btn-primary py-2.5 px-4 text-xs font-pixel tracking-wide flex items-center justify-center gap-2"
                    >
                      <span>{isSpinning ? 'GIRANDO...' : '▶ JUGAR'}</span>
                    </button>

                    <button
                      id="btn-fred-shuffle"
                      type="button"
                      disabled={isSpinning}
                      onClick={handleShuffleDeck}
                      className="fred-btn-secondary py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <span>⇄ BARAJAR ARCHIVO</span>
                    </button>

                    <button
                      id="btn-fred-sound"
                      type="button"
                      onClick={handleToggleSound}
                      className={`fred-btn-secondary py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 ${
                        soundEnabled ? 'fred-btn-active' : ''
                      }`}
                    >
                      <span>
                        ♪ SONIDO: {soundEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* "Selección del destino" Winning Article Preview Panel */}
                <div
                  id="fred-selection-panel"
                  className="lg:col-span-5 fred-result-card rounded-md p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b pb-2 font-mono-mac text-xs border-[var(--fred-border)]">
                      <span className="font-bold uppercase tracking-wider text-[var(--fred-ink-dark)]">
                        Selección del destino
                      </span>
                      <span className="font-pixel text-xs px-2 py-0.5 rounded fred-tag-pill">
                        CASILLA #{String(activePadIndex + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 font-mono-mac text-[11px]">
                      <span className="px-2 py-0.5 rounded font-bold fred-tag-pill">
                        {selectedFredArticle.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded fred-tag-pill">
                          {selectedFredArticle.evergreenBadge || 'Perenne'}
                        </span>
                        <span className="font-bold text-[var(--fred-ink-dark)]">
                          {selectedFredArticle.readingTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-1">
                      <div className="p-2 rounded shrink-0 fred-tag-pill">
                        <SpritePreview
                          spriteKey={selectedFredArticle.sprite}
                          theme={theme}
                          width={32}
                          height={32}
                          className="w-8 h-8"
                        />
                      </div>
                      <h3
                        id="fred-winner-title"
                        className="font-pixel text-sm sm:text-base leading-snug text-[var(--fred-ink-dark)]"
                      >
                        {selectedFredArticle.title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-muted)]">
                      {selectedFredArticle.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedFredArticle.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-mac text-[10px] px-2 py-0.5 rounded fred-tag-pill"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t flex items-center justify-between gap-2 border-[var(--fred-border)]">
                    <span className="font-mono-mac text-[11px] text-[var(--fred-ink-muted)]">
                      {isSpinning
                        ? 'Buscando en el archivo...'
                        : 'Listo para abrir'}
                    </span>
                    <button
                      id="btn-fred-read-winner"
                      type="button"
                      disabled={isSpinning}
                      onClick={() => handleOpenArticle(selectedFredArticle)}
                      className="fred-btn-primary px-4 py-2 text-xs font-mono-mac font-bold"
                    >
                      Leer este apunte →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ZONE 3: Archivo Perenne (Explorador Atemporal) */}
          <section
            id="archivo-perenne-explorer"
            aria-label="Archivo Perenne"
            className="space-y-5 pt-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 pb-3 border-[var(--mac-border)]">
              <div>
                <span className="font-mono-mac text-[10px] uppercase font-bold opacity-75 block">
                  Explorador Atemporal · Sin carpetas por año
                </span>
                <h3 className="font-pixel text-lg sm:text-xl">
                  Archivo Perenne ({filteredArticles.length} apuntes)
                </h3>
              </div>

              {/* Sort Toggle: Descubrimiento, Más breves, Recientes */}
              <div className="flex items-center gap-1.5 font-mono-mac text-xs">
                <span className="text-[11px] font-bold opacity-75 mr-1">
                  Orden:
                </span>
                {SORT_OPTIONS.map((opt) => {
                  const isActive = sortMode === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-sort-mode={opt.key}
                      onClick={() => setSortMode(opt.key)}
                      className={`mac-btn px-2.5 py-1 text-[11px] font-semibold ${
                        isActive ? 'mac-chip-active' : ''
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Discovery Controls: Topic Chips + Reading-Time Filter + Search Input */}
            <div className="p-4 border-2 rounded-md space-y-3.5 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Topic Filter Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-mac text-[11px] font-bold mr-1">
                    Tema:
                  </span>
                  {ARTICLE_CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold ${
                          isActive ? 'mac-chip-active' : ''
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <div className="w-full md:w-64 shrink-0">
                  <input
                    id="apuntes-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por palabra o etiqueta..."
                    aria-label="Buscar artículo o tema"
                    className="w-full px-3 py-1.5 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
                  />
                </div>
              </div>

              {/* Reading-Time Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--mac-border)]">
                <span className="font-mono-mac text-[11px] font-bold mr-1">
                  Tiempo de lectura:
                </span>
                {READING_TIME_OPTIONS.map((rt) => {
                  const isActive = readingTimeFilter === rt.key;
                  return (
                    <button
                      key={rt.key}
                      type="button"
                      data-reading-time={rt.key}
                      onClick={() => setReadingTimeFilter(rt.key)}
                      className={`mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold ${
                        isActive ? 'mac-chip-active' : ''
                      }`}
                    >
                      {rt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Evergreen Articles Grid (Anti-Obsolescence Date Treatment: NO publication years on cards) */}
            {filteredArticles.length === 0 ? (
              <div className="p-8 border-2 rounded-md text-center font-mono-mac text-xs space-y-2 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                <p className="font-bold">
                  No encontramos apuntes con esa combinación de filtros.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Todos');
                    setReadingTimeFilter('all');
                  }}
                  className="mac-btn px-3 py-1.5 text-[11px] font-semibold"
                >
                  Restablecer filtros del archivo
                </button>
              </div>
            ) : (
              <div
                id="apuntes-list"
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {filteredArticles.map((article) => {
                  const isRead = readArticleIds.includes(article.id);
                  return (
                    <article
                      key={article.id}
                      className="p-4 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
                    >
                      <div className="space-y-3">
                        {/* Anti-Obsolescence Header: Category + Evergreen Badge + Reading Time */}
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                              {article.category}
                            </span>
                            {article.isFeaturedNew ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase border theme-badge-dark">
                                Nuevo
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 border rounded text-[10px] opacity-85 border-[var(--mac-border)]">
                                {article.evergreenBadge || 'Perenne'}
                              </span>
                            )}
                          </div>
                          <span className="font-semibold">
                            {article.readingTime}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-pixel text-sm sm:text-base leading-snug">
                            {article.title}
                          </h4>
                          <div className="p-1.5 border rounded shrink-0 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                            <SpritePreview
                              spriteKey={article.sprite}
                              theme={theme}
                              width={28}
                              height={28}
                              className="w-7 h-7"
                            />
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm leading-relaxed text-[var(--mac-muted)]">
                          {article.excerpt}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t flex items-center justify-between gap-2 border-[var(--mac-border)]">
                        <div className="flex flex-wrap items-center gap-1">
                          {article.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="font-mono-mac text-[10px] px-1.5 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]"
                            >
                              #{tag}
                            </span>
                          ))}
                          {isRead && (
                            <span className="font-mono-mac text-[10px] font-bold ml-1 opacity-75">
                              • Leído ✓
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(article)}
                          className="mac-btn-primary px-3 py-1.5 text-xs font-mono-mac font-semibold shrink-0"
                        >
                          Leer apunte →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
