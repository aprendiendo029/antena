import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  BOOK_REVIEW_CATEGORIES,
  BookReviewCategory,
  BookReviewItem,
  INITIAL_BOOK_REVIEWS,
  SECTION_META,
} from '../data/blogContent';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface ResenasSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

function renderPixelStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

function formatCatalogCode(index: number): string {
  return `REF. ANT-${String(index + 1).padStart(3, '0')}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Native Web Audio API synthesizer for "El Fichero de Biblioteca":
 * - playCardFlipRiffle: crisp paper index-card riffle/tick as cards flip in the drawer
 * - playRubberStampThud: low paper thump + crisp ink-stamp snap when RECOMENDADO lands
 */
class LibraryCatalogAudioSynth {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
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

  public playCardFlipRiffle(progress = 0.5): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.024));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.9);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    // Pitch subtly lowers as the card flip slows down
    filter.frequency.setValueAtTime(1750 - progress * 550, now);
    filter.Q.setValueAtTime(2.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noiseSource.start(now);
  }

  public playRubberStampThud(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Warm wooden rubber-stamp thump on index card
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(145, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.095);

    thumpGain.gain.setValueAtTime(0.18, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.1);

    // 2. Crisp paper-contact snap
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.04));
    const snapBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = snapBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.5);
    }

    const snapSource = ctx.createBufferSource();
    snapSource.buffer = snapBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.12, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    snapSource.connect(filter);
    filter.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapSource.start(now);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const ResenasSection: React.FC<ResenasSectionProps> = ({
  hidden = false,
  theme,
}) => {
  // Archive filters (Zone 3)
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | BookReviewCategory
  >('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Full review modal state
  const [activeModalReview, setActiveModalReview] =
    useState<BookReviewItem | null>(null);

  // Zone 1: Featured "NUEVA" review
  const newestReview = useMemo(
    () => INITIAL_BOOK_REVIEWS.find((r) => r.isNew) || INITIAL_BOOK_REVIEWS[0],
    []
  );

  // Zone 2: "El Fichero de Biblioteca" states
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(1);
  const [drawnIdsInSession, setDrawnIdsInSession] = useState<string[]>([
    INITIAL_BOOK_REVIEWS[1]?.id || INITIAL_BOOK_REVIEWS[0].id,
  ]);
  const [isFlippingCards, setIsFlippingCards] = useState<boolean>(false);
  const [flipStepOffset, setFlipStepOffset] = useState<number>(0);
  const [isCardExtracted, setIsCardExtracted] = useState<boolean>(true);
  const [isStampVisible, setIsStampVisible] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const synthRef = useRef<LibraryCatalogAudioSynth | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearCatalogTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    synthRef.current = new LibraryCatalogAudioSynth();
    return () => {
      clearCatalogTimers();
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, [clearCatalogTimers]);

  const currentCatalogReview =
    INITIAL_BOOK_REVIEWS[currentCardIndex] || INITIAL_BOOK_REVIEWS[0];
  const currentCatalogCode = formatCatalogCode(currentCardIndex);

  // Previous / Next neighbor cards for manual tab browsing in the drawer
  const handleStepCard = (delta: number) => {
    if (isFlippingCards) return;
    clearCatalogTimers();
    const total = INITIAL_BOOK_REVIEWS.length;
    const nextIdx = (currentCardIndex + delta + total) % total;
    setCurrentCardIndex(nextIdx);
    setIsCardExtracted(true);
    setIsStampVisible(true);
    if (soundEnabled && synthRef.current) {
      synthRef.current.playCardFlipRiffle(0.3);
    }
  };

  // Trigger ~2.0s Card Catalog Flipping Sequence + Ink Stamp Reveal
  const handleExtractCard = useCallback(() => {
    if (isFlippingCards || INITIAL_BOOK_REVIEWS.length === 0) return;
    clearCatalogTimers();

    // Prioritize reviews not yet drawn during the current session
    const undrawnIndices = INITIAL_BOOK_REVIEWS.map((r, idx) => ({
      id: r.id,
      idx,
    })).filter(
      (item) =>
        !drawnIdsInSession.includes(item.id) && item.idx !== currentCardIndex
    );

    let winnerIndex = 0;
    let resetSession = false;

    if (undrawnIndices.length > 0) {
      const picked =
        undrawnIndices[Math.floor(Math.random() * undrawnIndices.length)];
      winnerIndex = picked.idx;
    } else {
      resetSession = true;
      const allOtherIndices = INITIAL_BOOK_REVIEWS.map((_, idx) => idx).filter(
        (idx) => idx !== currentCardIndex
      );
      winnerIndex =
        allOtherIndices[Math.floor(Math.random() * allOtherIndices.length)] ?? 0;
    }

    const winnerReview = INITIAL_BOOK_REVIEWS[winnerIndex];

    // Respect prefers-reduced-motion with instant card draw
    if (prefersReducedMotion()) {
      setCurrentCardIndex(winnerIndex);
      setIsCardExtracted(true);
      setIsStampVisible(true);
      setDrawnIdsInSession((prev) =>
        resetSession ? [winnerReview.id] : [...prev, winnerReview.id]
      );
      if (soundEnabled && synthRef.current) {
        synthRef.current.playRubberStampThud();
      }
      return;
    }

    setIsFlippingCards(true);
    setIsCardExtracted(false);
    setIsStampVisible(false);

    // 16 card-flipping steps smoothly decelerating over ~2.0 seconds
    const totalFlips = 16;
    const sequence: number[] = [];
    let cursor = currentCardIndex;

    for (let i = 0; i < totalFlips - 1; i++) {
      cursor = (cursor + 1 + (i % 2)) % INITIAL_BOOK_REVIEWS.length;
      if (i === totalFlips - 2 && cursor === winnerIndex) {
        cursor = (cursor + 1) % INITIAL_BOOK_REVIEWS.length;
      }
      sequence.push(cursor);
    }
    sequence.push(winnerIndex);

    let elapsed = 0;
    sequence.forEach((cardIdx, stepIdx) => {
      const progress = stepIdx / (totalFlips - 1);
      // Fast riffle at start (~55ms), smoothly decelerating to ~240ms on final card
      const stepDelay = Math.round(52 + Math.pow(progress, 2.15) * 190);
      elapsed += stepDelay;

      const t = setTimeout(() => {
        setCurrentCardIndex(cardIdx);
        setFlipStepOffset((stepIdx + 1) % 3);

        if (soundEnabled && synthRef.current) {
          synthRef.current.playCardFlipRiffle(progress);
        }

        // Final card reached: extract upward + snap RECOMENDADO rubber stamp
        if (stepIdx === totalFlips - 1) {
          setIsFlippingCards(false);
          setFlipStepOffset(0);
          setIsCardExtracted(true);
          setDrawnIdsInSession((prev) =>
            resetSession ? [winnerReview.id] : [...prev, winnerReview.id]
          );

          const stampTimer = setTimeout(() => {
            setIsStampVisible(true);
            if (soundEnabled && synthRef.current) {
              synthRef.current.playRubberStampThud();
            }
          }, 95);
          timersRef.current.push(stampTimer);
        }
      }, elapsed);

      timersRef.current.push(t);
    });
  }, [
    isFlippingCards,
    clearCatalogTimers,
    drawnIdsInSession,
    currentCardIndex,
    soundEnabled,
  ]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && synthRef.current) {
      synthRef.current.playCardFlipRiffle(0.2);
    }
  };

  // Filtered reviews for Zone 3 manual catalog grid
  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_BOOK_REVIEWS.filter((book) => {
      if (selectedCategory !== 'Todos' && book.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.excerpt.toLowerCase().includes(q) ||
        book.takeaway.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div
      id="section-resenas"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-7`}
    >
      {/* Section Header with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.resenas.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              {INITIAL_BOOK_REVIEWS.length} libros reseñados en catálogo
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Libros</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí las reseñas de los libros que nos han gustado
          </p>
        </div>
      </div>

      {/* Full Retro Book Review Modal View */}
      {activeModalReview ? (
        <article
          id="resena-reader-modal"
          className="fred-console-frame rounded-md overflow-hidden"
        >
          <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
            <button
              id="btn-close-resena-modal"
              type="button"
              onClick={() => setActiveModalReview(null)}
              className="fred-btn-secondary px-2.5 py-0.5 text-[11px] font-mono-mac font-bold"
            >
              ← Volver a Libros
            </button>
            <span className="fred-title-pill px-3 py-0.5 text-[11px] font-mono-mac font-bold rounded-sm truncate max-w-xs">
              {activeModalReview.title}.ficha
            </span>
            <div className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>

          <div className="p-5 sm:p-8 space-y-6 bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-b pb-3 border-[var(--fred-border)]">
              <div className="flex flex-wrap items-center gap-2">
                {activeModalReview.isNew && (
                  <span className="px-2 py-0.5 rounded-sm font-pixel text-[10px] bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]">
                    ★ NUEVA
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded font-bold fred-tag-pill">
                  {activeModalReview.category}
                </span>
                <span className="px-2.5 py-0.5 rounded font-bold fred-tag-pill">
                  {renderPixelStars(activeModalReview.rating)} (
                  {activeModalReview.rating}/5)
                </span>
              </div>
              <span className="text-[11px] italic text-[var(--fred-ink-muted)]">
                Edición original: {activeModalReview.year} ·{' '}
                {activeModalReview.date}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-md shrink-0 hidden sm:block fred-tag-pill">
                <SpritePreview
                  spriteKey={activeModalReview.sprite}
                  theme={theme}
                  width={44}
                  height={44}
                  className="w-11 h-11"
                />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-pixel text-lg sm:text-2xl leading-snug text-[var(--fred-ink-dark)]">
                  {activeModalReview.title}
                </h3>
                <p className="font-mono-mac text-xs sm:text-sm font-bold text-[var(--fred-ink-muted)]">
                  Autor: {activeModalReview.author}
                </p>
                <p className="text-xs sm:text-sm pt-1 text-[var(--fred-ink-dark)]">
                  {activeModalReview.excerpt}
                </p>
              </div>
            </div>

            {/* Key Takeaway Box */}
            <div className="p-4 rounded-md font-mono-mac text-xs fred-result-card">
              <strong className="uppercase text-[10px] tracking-wider block mb-1 text-[var(--fred-ink-muted)]">
                Idea clave del libro:
              </strong>
              <p className="leading-relaxed font-semibold">
                {activeModalReview.takeaway}
              </p>
            </div>

            {/* Full Review Paragraphs */}
            <div className="border-t-2 pt-5 space-y-4 text-sm sm:text-base leading-relaxed border-[var(--fred-border)]">
              {activeModalReview.reviewParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Favorite Quote */}
            <blockquote className="p-4 border-l-4 font-mono-mac text-xs sm:text-sm italic border-[var(--fred-border)] bg-[var(--fred-pad-idle)]">
              <span className="block font-bold not-italic text-[10px] uppercase mb-1 text-[var(--fred-ink-muted)]">
                Cita subrayada en el ejemplar:
              </span>
              {activeModalReview.favoriteQuote}
            </blockquote>

            <div className="border-t-2 pt-4 flex flex-wrap items-center justify-between gap-3 border-[var(--fred-border)]">
              <button
                type="button"
                onClick={() => {
                  setActiveModalReview(null);
                  setTimeout(() => handleExtractCard(), 90);
                }}
                className="fred-btn-primary px-4 py-2 text-xs font-mono-mac font-bold"
              >
                [≡] Extraer otra ficha del archivo
              </button>
              <button
                type="button"
                onClick={() => setActiveModalReview(null)}
                className="fred-btn-secondary px-3.5 py-2 text-xs font-mono-mac font-bold"
              >
                Cerrar reseña
              </button>
            </div>
          </div>
        </article>
      ) : (
        <>
          {/* ZONE 1: Reseña Más Reciente con Bandera ("NUEVA") */}
          <section
            id="resena-nueva-highlight"
            aria-label="Reseña más reciente"
            className="fred-console-frame rounded-md overflow-hidden relative"
          >
            <div className="px-3.5 py-2 border-b-2 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-[var(--fred-border)] bg-[var(--fred-pad-idle)]">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* 1-bit retro pixelated flag/ribbon badge labeled NUEVA */}
                <div
                  id="bandera-resena-nueva"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 rounded-sm font-pixel text-[11px] tracking-wide bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] border-[var(--fred-border)] shadow-[2px_2px_0px_var(--fred-border)]"
                >
                  <span aria-hidden="true">★</span>
                  <span>NUEVA</span>
                </div>
                <span className="font-bold text-[var(--fred-ink-dark)]">
                  Reseña más reciente en la biblioteca
                </span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded fred-tag-pill">
                {renderPixelStars(newestReview.rating)} ({newestReview.rating}/5)
              </span>
            </div>

            <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--fred-surface)]">
              <div className="flex items-start gap-3.5 max-w-3xl">
                <div className="p-2.5 rounded-md shrink-0 hidden sm:block fred-tag-pill">
                  <SpritePreview
                    spriteKey={newestReview.sprite}
                    theme={theme}
                    width={40}
                    height={40}
                    className="w-10 h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[11px]">
                    <span className="px-2 py-0.5 rounded font-bold fred-tag-pill">
                      {newestReview.category}
                    </span>
                    <span className="font-bold text-[var(--fred-ink-muted)]">
                      Autor: {newestReview.author} ({newestReview.year})
                    </span>
                    <span className="text-[var(--fred-ink-muted)]">
                      • {newestReview.date}
                    </span>
                  </div>
                  <h3 className="font-pixel text-base sm:text-lg leading-snug text-[var(--fred-ink-dark)]">
                    {newestReview.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-muted)]">
                    {newestReview.excerpt}
                  </p>
                </div>
              </div>

              <button
                id="btn-read-newest-review"
                type="button"
                onClick={() => setActiveModalReview(newestReview)}
                className="fred-btn-primary px-4 py-2.5 text-xs font-mono-mac font-bold shrink-0 self-start md:self-center"
              >
                Leer reseña completa →
              </button>
            </div>
          </section>

          {/* ZONE 2: Signature Interactive Module — "El Fichero de Biblioteca" (Library Card Catalog) */}
          <section
            id="fichero-de-biblioteca-window"
            aria-label="Fichero de Biblioteca Archivo de Reseñas"
            className="fred-console-frame rounded-md overflow-hidden"
          >
            {/* Classic Mac Window Titlebar */}
            <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
              <div
                className="w-3.5 h-3.5 border-2 rounded-sm shrink-0 bg-[var(--fred-surface)] border-[var(--fred-border)]"
                aria-hidden="true"
              />
              <span className="fred-title-pill px-3 py-0.5 text-xs font-mono-mac font-bold rounded-sm">
                Fichero de Biblioteca · Archivo de Reseñas
              </span>
              <div className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {/* A. Stylized 1-Bit Library Catalog Cabinet Drawer Front Header */}
              <div className="p-3.5 sm:p-4 rounded-md border-2 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] shadow-[3px_3px_0px_var(--fred-border)] flex flex-col sm:flex-row items-center justify-between gap-3">
                {/* Left: Metallic Brass Label Holder */}
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 border-2 rounded-sm border-[var(--fred-border)] bg-[var(--fred-surface)] shadow-[2px_2px_0px_var(--fred-border)] flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full border border-[var(--fred-border)] bg-[var(--fred-pad-hover)]"
                      aria-hidden="true"
                    />
                    <span className="font-pixel text-[11px] sm:text-xs tracking-wider text-[var(--fred-ink-dark)]">
                      CATÁLOGO A–Z · ARCHIVO VIVO
                    </span>
                    <span
                      className="w-2 h-2 rounded-full border border-[var(--fred-border)] bg-[var(--fred-pad-hover)]"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-mono-mac text-xs font-bold text-[var(--fred-ink-muted)] hidden md:inline">
                    Cajón de fichas bibliográficas ({INITIAL_BOOK_REVIEWS.length}{' '}
                    ejemplares)
                  </span>
                </div>

                {/* Right: Tactile Drawer Pull Handle + Status */}
                <div className="flex items-center gap-3">
                  <button
                    id="btn-drawer-pull-handle"
                    type="button"
                    disabled={isFlippingCards}
                    onClick={handleExtractCard}
                    title="Tirar del cajón para extraer una ficha al azar"
                    className="fred-btn-secondary px-3 py-1.5 text-[11px] font-mono-mac font-bold flex items-center gap-2"
                  >
                    <span
                      className="inline-block w-5 h-2.5 border-2 rounded-sm border-[var(--fred-border)] bg-[var(--fred-pad-winner)]"
                      aria-hidden="true"
                    />
                    <span>TIRADOR DEL CAJÓN</span>
                  </button>

                  <span
                    id="fichero-progress-badge"
                    className="font-mono-mac text-[11px] font-bold px-2.5 py-1 rounded fred-tag-pill"
                  >
                    Ficha {currentCardIndex + 1} de{' '}
                    {INITIAL_BOOK_REVIEWS.length}
                  </span>
                </div>
              </div>

              {/* B. Index Card Deck Stage (Stacked Ruled Bibliographic Index Cards) */}
              <div className="relative pt-5 pb-2 px-1 sm:px-4">
                {/* Back Stacked Index Card Layer 2 (Depth illusion) */}
                <div
                  aria-hidden="true"
                  className={`mx-auto max-w-3xl h-4 rounded-t-md border-2 border-b-0 border-[var(--fred-border)] bg-[var(--fred-pad-hover)] transition-transform duration-150 ${
                    isFlippingCards && flipStepOffset === 2
                      ? '-translate-y-1'
                      : 'translate-y-0'
                  }`}
                  style={{ width: '92%' }}
                />

                {/* Middle Stacked Index Card Layer 1 (With Alphabetical Guide Tabs) */}
                <div
                  aria-hidden="true"
                  className={`mx-auto max-w-3xl h-4 rounded-t-md border-2 border-b-0 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] flex items-center justify-between px-4 transition-transform duration-150 ${
                    isFlippingCards && flipStepOffset === 1
                      ? '-translate-y-1'
                      : 'translate-y-0'
                  }`}
                  style={{ width: '96%' }}
                >
                  <span className="font-mono-mac text-[9px] font-bold tracking-widest text-[var(--fred-ink-muted)]">
                    [A–F]
                  </span>
                  <span className="font-mono-mac text-[9px] font-bold tracking-widest text-[var(--fred-ink-muted)]">
                    [G–M]
                  </span>
                  <span className="font-mono-mac text-[9px] font-bold tracking-widest text-[var(--fred-ink-muted)]">
                    [N–Z]
                  </span>
                </div>

                {/* Foreground Active Bibliographic Index Card */}
                <article
                  id="fichero-active-card"
                  data-card-state={
                    isFlippingCards
                      ? 'flipping'
                      : isCardExtracted
                        ? 'extracted'
                        : 'idle'
                  }
                  className={`mx-auto max-w-3xl rounded-md border-2 border-[var(--fred-border)] bg-[var(--fred-surface)] text-[var(--fred-ink-dark)] shadow-[5px_5px_0px_var(--fred-border)] relative overflow-hidden transition-transform duration-200 ${
                    isFlippingCards
                      ? 'translate-y-1 opacity-95'
                      : isCardExtracted
                        ? '-translate-y-1.5'
                        : 'translate-y-0'
                  }`}
                >
                  {/* Top Bibliographic Red/Ink Double Rule Header */}
                  <div className="px-4 sm:px-6 py-2.5 border-b-2 border-double border-[var(--fred-border)] bg-[var(--fred-pad-idle)] flex flex-wrap items-center justify-between gap-2 font-mono-mac">
                    <div className="flex items-center gap-2">
                      <span
                        id="fichero-card-code"
                        className="font-pixel text-xs px-2 py-0.5 border rounded-sm border-[var(--fred-border)] bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]"
                      >
                        {currentCatalogCode}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded fred-tag-pill">
                        {currentCatalogReview.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-bold px-2 py-0.5 border rounded border-[var(--fred-border)] bg-[var(--fred-surface)]"
                        aria-label={`Calificación ${currentCatalogReview.rating} de 5`}
                      >
                        {renderPixelStars(currentCatalogReview.rating)} (
                        {currentCatalogReview.rating}/5)
                      </span>
                    </div>
                  </div>

                  {/* Animated Angled Rubber-Stamp Impression ("RECOMENDADO · SELECCIÓN DEL ARCHIVO") */}
                  {isStampVisible && !isFlippingCards && (
                    <div
                      id="fichero-rubber-stamp"
                      className="sm:absolute sm:top-14 sm:right-6 mx-4 mt-3 sm:m-0 inline-flex flex-col items-center justify-center px-3 py-1 border-2 border-[var(--fred-border)] bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] shadow-[2px_2px_0px_var(--fred-border)] -rotate-3 select-none z-10"
                    >
                      <div className="border border-[var(--fred-ink-light)] px-2 py-0.5 text-center">
                        <span className="font-pixel text-[10px] sm:text-xs tracking-widest block leading-none">
                          ★ RECOMENDADO ★
                        </span>
                        <span className="font-mono-mac text-[8px] uppercase tracking-widest block mt-0.5 opacity-90">
                          SELECCIÓN DEL ARCHIVO
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Ruled Index Card Body */}
                  <div
                    className="p-4 sm:p-6 space-y-4"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, var(--fred-pad-hover) 27px, var(--fred-pad-hover) 28px)',
                    }}
                  >
                    <div className="flex items-start gap-3.5 pr-0 sm:pr-44">
                      <div className="p-2 rounded border-2 border-[var(--fred-border)] bg-[var(--fred-surface)] shrink-0">
                        <SpritePreview
                          spriteKey={currentCatalogReview.sprite}
                          theme={theme}
                          width={36}
                          height={36}
                          className="w-9 h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3
                          id="fichero-card-title"
                          className="font-pixel text-base sm:text-lg leading-snug text-[var(--fred-ink-dark)]"
                        >
                          {currentCatalogReview.title}
                        </h3>
                        <p className="font-mono-mac text-xs sm:text-sm font-bold text-[var(--fred-ink-muted)]">
                          Autor: {currentCatalogReview.author} · Ed.{' '}
                          {currentCatalogReview.year}
                        </p>
                      </div>
                    </div>

                    {/* Excerpt / Takeaway on the Ruled Lines */}
                    <div className="p-3 rounded border border-[var(--fred-border)] bg-[var(--fred-surface)] space-y-1.5">
                      <span className="font-mono-mac text-[10px] uppercase font-bold tracking-wider block text-[var(--fred-ink-muted)]">
                        Nota de ficha bibliográfica:
                      </span>
                      <p className="text-xs sm:text-sm leading-relaxed text-[var(--fred-ink-dark)]">
                        {currentCatalogReview.excerpt}
                      </p>
                      <p className="font-mono-mac text-xs italic text-[var(--fred-ink-muted)] pt-1">
                        “{currentCatalogReview.takeaway}”
                      </p>
                    </div>

                    {/* Bottom of Index Card: Classic Rod Punch-Hole Circle Detail + Action CTA */}
                    <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 font-mono-mac">
                        <button
                          type="button"
                          disabled={isFlippingCards}
                          onClick={() => handleStepCard(-1)}
                          title="Ficha anterior"
                          className="fred-btn-secondary px-2.5 py-1 text-[11px] font-bold"
                        >
                          ◀ Anterior
                        </button>
                        <button
                          type="button"
                          disabled={isFlippingCards}
                          onClick={() => handleStepCard(1)}
                          title="Ficha siguiente"
                          className="fred-btn-secondary px-2.5 py-1 text-[11px] font-bold"
                        >
                          Siguiente ▶
                        </button>
                      </div>

                      {/* Classic Library Card Catalog Brass-Rod Punch-Hole Circle Detail */}
                      <div
                        className="flex flex-col items-center justify-center"
                        aria-hidden="true"
                        title="Perforación de varilla de fichero"
                      >
                        <div className="w-5 h-5 rounded-full border-2 border-[var(--fred-border)] bg-[var(--fred-pad-hover)] shadow-[inset_1px_1px_0px_var(--fred-border)] flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-[var(--fred-border)]" />
                        </div>
                      </div>

                      <button
                        id="btn-fichero-read-review"
                        type="button"
                        disabled={isFlippingCards}
                        onClick={() =>
                          setActiveModalReview(currentCatalogReview)
                        }
                        className="fred-btn-primary px-4 py-2 text-xs font-mono-mac font-bold"
                      >
                        Leer reseña completa →
                      </button>
                    </div>
                  </div>
                </article>
              </div>

              {/* C. Bottom Control Bar: EXTRAER FICHA + SONIDO: SÍ / NO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-mono-mac">
                <button
                  id="btn-fichero-extract"
                  type="button"
                  disabled={isFlippingCards}
                  onClick={handleExtractCard}
                  className="sm:col-span-2 fred-btn-primary py-2.5 px-4 text-xs font-pixel tracking-wide flex items-center justify-center gap-2"
                >
                  <span>
                    {isFlippingCards
                      ? 'BUSCANDO EN EL FICHERO...'
                      : '[≡] EXTRAER FICHA (AL AZAR)'}
                  </span>
                </button>

                <button
                  id="btn-fichero-sound"
                  type="button"
                  onClick={handleToggleSound}
                  className={`fred-btn-secondary py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 ${
                    soundEnabled ? 'fred-btn-active' : ''
                  }`}
                >
                  <span>
                    ♪ SONIDO: {soundEnabled ? 'SÍ' : 'NO'}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* ZONE 3: Manual Library Archive Explorer (Search + Category Chips) */}
          <section
            id="resenas-archive-explorer"
            aria-label="Catálogo completo de reseñas"
            className="space-y-5 pt-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 pb-3 border-[var(--mac-border)]">
              <div>
                <span className="font-mono-mac text-[10px] uppercase font-bold opacity-75 block">
                  Biblioteca Perenne · Exploración Manual
                </span>
                <h3 className="font-pixel text-lg sm:text-xl">
                  Catálogo de Libros ({filteredReviews.length} reseñas)
                </h3>
              </div>
            </div>

            {/* Filter Bar: Category Chips + Search Input */}
            <div className="p-4 border-2 rounded-md flex flex-col md:flex-row md:items-center justify-between gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono-mac text-[11px] font-bold mr-1">
                  Género:
                </span>
                {BOOK_REVIEW_CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      data-review-category={cat}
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

              <div className="flex items-center gap-2 w-full md:w-64">
                <input
                  id="resenas-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar título o autor..."
                  aria-label="Buscar reseñas por título o autor"
                  className="w-full px-3 py-1.5 text-xs font-mono-mac border-2 rounded bg-[var(--mac-surface)] text-[var(--mac-ink)] border-[var(--mac-border)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mac-btn px-2 py-1 text-[11px] font-mono-mac font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Book Review Grid Cards */}
            {filteredReviews.length === 0 ? (
              <div className="p-8 border-2 rounded-md text-center space-y-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                <p className="font-pixel text-sm">
                  No encontramos libros con esos criterios
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Todos');
                    setSearchQuery('');
                  }}
                  className="mac-btn px-3.5 py-1.5 text-xs font-mono-mac font-bold"
                >
                  Mostrar todas las reseñas
                </button>
              </div>
            ) : (
              <div
                id="resenas-list"
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {filteredReviews.map((book, idx) => (
                  <article
                    key={book.id}
                    className="p-4 sm:p-5 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 font-mono-mac text-[11px]">
                        <div className="flex items-center gap-1.5">
                          {book.isNew && (
                            <span className="px-2 py-0.5 rounded-sm font-pixel text-[9px] bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]">
                              ★ NUEVA
                            </span>
                          )}
                          <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                            {book.category}
                          </span>
                          <span className="text-[10px] opacity-70">
                            {formatCatalogCode(idx)}
                          </span>
                        </div>
                        <span
                          className="text-xs font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]"
                          aria-label={`Calificación ${book.rating} de 5`}
                        >
                          {renderPixelStars(book.rating)}
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="p-2 border-2 rounded-md shrink-0 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                          <SpritePreview
                            spriteKey={book.sprite}
                            theme={theme}
                            width={32}
                            height={32}
                            className="w-8 h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-pixel text-sm sm:text-base leading-snug">
                            {book.title}
                          </h4>
                          <p className="font-mono-mac text-xs font-bold text-[var(--mac-muted)]">
                            {book.author} · {book.year}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-[var(--mac-muted)]">
                        {book.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between gap-2 font-mono-mac border-[var(--mac-border)]">
                      <span className="text-[10px] opacity-75">
                        {book.date}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveModalReview(book)}
                        className="mac-btn px-3 py-1.5 text-xs font-bold"
                      >
                        Leer reseña completa →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
