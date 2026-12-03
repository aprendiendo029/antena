import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from 'react';
import {
  CuratedQuoteItem,
  INITIAL_CURATED_QUOTES,
  SECTION_META,
} from '../data/blogContent';

export interface QuotesEditorialSectionProps {
  hidden?: boolean;
  onShowToast: (message: string) => void;
}

const QUOTE_THEMES: ('Todos' | CuratedQuoteItem['theme'])[] = [
  'Todos',
  'Simplicidad y Diseño',
  'Naturaleza y Caminatas',
  'Lectura y Calma',
  'Animales y Vida',
];

/**
 * Curated Spanish Mechanical Drum Character Set
 */
const DRUM_CHARS =
  ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ0123456789.,;:¡!¿?"-—()#';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const temp = document.createElement('textarea');
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
}

/**
 * Formats dispatch board code: TABLERO #01 .. TABLERO #20
 */
function formatBoardDispatchCode(index: number): string {
  return `TABLERO #${String(index + 1).padStart(2, '0')}`;
}

/**
 * Normalizes quote characters for mechanical split-flap display while preserving full Spanish characters
 */
function normalizeMechanicalText(input: string): string {
  return input
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .toUpperCase();
}

/**
 * Word-aware wrapping helper: wraps uppercase Spanish text into rows of at most `cols` characters
 * without cutting words mid-word, padding each row with blank spaces `' '` to exactly `cols` tiles.
 */
function wrapWordsToFixedColumns(text: string, cols: number): string[] {
  const normalized = normalizeMechanicalText(text).trim();
  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [' '.repeat(cols)];
  }

  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if (word.length > cols) {
      if (currentLine.length > 0) {
        lines.push(currentLine.padEnd(cols, ' '));
        currentLine = '';
      }
      let remaining = word;
      while (remaining.length > cols) {
        lines.push(remaining.slice(0, cols));
        remaining = remaining.slice(cols);
      }
      currentLine = remaining;
    } else if (currentLine.length === 0) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= cols) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine.padEnd(cols, ' '));
      currentLine = word;
    }
  }

  if (currentLine.length > 0) {
    lines.push(currentLine.padEnd(cols, ' '));
  }

  return lines;
}

export interface SplitFlapMatrixLayout {
  cols: number;
  rows: string[];
  authorRowIndex: number;
}

/**
 * Builds the complete rectangular wall of mechanical split-flap characters:
 * - Upper rows: word-wrapped uppercase quote lines padded with blank tiles (`' '`)
 * - Minimum of 3 quote rows so short quotes still have classic departure-board presence
 * - Bottom dedicated author row: `— AUTOR` on the left and `#XX` dispatch code on the right, padded with `' '`
 */
function buildWordAwareSplitFlapMatrix(
  quote: CuratedQuoteItem,
  quoteIndex: number,
  cols: number,
  minTotalRows = 0
): SplitFlapMatrixLayout {
  const quoteLines = wrapWordsToFixedColumns(quote.text, cols);

  // Ensure at least 3 quote rows for balanced board proportions
  while (quoteLines.length < 3) {
    quoteLines.push(' '.repeat(cols));
  }

  // Format dedicated bottom author & dispatch code row
  const dispatchShort = `#${String(quoteIndex + 1).padStart(2, '0')}`;
  const authorPrefix = `— ${normalizeMechanicalText(quote.author)}`;
  const maxAuthorLen = Math.max(4, cols - dispatchShort.length - 1);
  const trimmedAuthor =
    authorPrefix.length > maxAuthorLen
      ? authorPrefix.slice(0, maxAuthorLen)
      : authorPrefix;
  const gapSpaces = Math.max(
    1,
    cols - trimmedAuthor.length - dispatchShort.length
  );
  const authorRow = (
    trimmedAuthor +
    ' '.repeat(gapSpaces) +
    dispatchShort
  ).slice(0, cols);

  // If transitioning from a taller quote, pad with blank rows before the author row
  const targetQuoteRows = Math.max(
    quoteLines.length,
    minTotalRows > 1 ? minTotalRows - 1 : quoteLines.length
  );
  while (quoteLines.length < targetQuoteRows) {
    quoteLines.push(' '.repeat(cols));
  }

  const allRows = [...quoteLines, authorRow];
  return {
    cols,
    rows: allRows,
    authorRowIndex: allRows.length - 1,
  };
}

/**
 * Individual Mechanical Split-Flap Tile (`SplitFlapTile`)
 * Pure CSS 1-Bit 2-half flip-clock / Solari tile with 3D top-to-bottom flap drop animation.
 */
interface SplitFlapTileProps {
  char: string;
  prevChar: string;
  isFlipping: boolean;
  flipPhase: number;
  isAuthorRow: boolean;
}

const SplitFlapTile: React.FC<SplitFlapTileProps> = React.memo(
  ({ char, prevChar, isFlipping, flipPhase, isAuthorRow }) => {
    const isBlank = char === ' ' && !isFlipping;
    const isUpperDropping = isFlipping && flipPhase % 2 === 0;

    // Monochromatic light-to-dark shade selection
    const tileBgClass = isFlipping
      ? flipPhase % 2 === 0
        ? 'bg-[var(--fred-pad-spin)] text-[var(--fred-ink-light)]'
        : 'bg-[var(--fred-pad-hover)] text-[var(--fred-ink-dark)]'
      : isBlank
        ? 'bg-[var(--fred-pad-idle)] text-[var(--fred-ink-muted)]'
        : 'bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]';

    const displayGlyph = char === ' ' ? '\u00A0' : char;
    const previousGlyph = prevChar === ' ' ? '\u00A0' : prevChar;

    return (
      <div
        data-flap-char={char}
        data-flap-flipping={isFlipping ? 'true' : 'false'}
        className={`relative aspect-[3/4] border border-[var(--fred-border)] rounded-[2px] select-none overflow-hidden shadow-[1px_1px_0px_var(--fred-border)] ${tileBgClass}`}
        style={{ perspective: '160px' }}
      >
        {/* 1. UPPER HALF OF MECHANICAL FLAP (shows top 50% of glyph) */}
        <div className="relative w-full h-1/2 overflow-hidden">
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[200%] flex items-center justify-center font-mono-mac font-bold leading-none ${
              isAuthorRow
                ? 'text-[11px] sm:text-xs md:text-sm'
                : 'text-xs sm:text-sm md:text-base'
            }`}
          >
            {displayGlyph}
          </span>
        </div>

        {/* 2. LOWER HALF OF MECHANICAL FLAP (shows bottom 50% of glyph) */}
        <div className="relative w-full h-1/2 overflow-hidden">
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 h-[200%] flex items-center justify-center font-mono-mac font-bold leading-none ${
              isAuthorRow
                ? 'text-[11px] sm:text-xs md:text-sm'
                : 'text-xs sm:text-sm md:text-base'
            }`}
          >
            {displayGlyph}
          </span>
        </div>

        {/* 3. PHYSICAL 3D DROPPING LEAF OVERLAY DURING ACTIVE FLIP */}
        {isFlipping && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 overflow-hidden border-b border-[var(--fred-border)] ${
              isUpperDropping
                ? 'top-0 h-1/2 origin-bottom bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]'
                : 'bottom-0 h-1/2 origin-top bg-[var(--fred-pad-spin)] text-[var(--fred-ink-light)]'
            }`}
            style={{
              transform: isUpperDropping
                ? 'rotateX(-68deg)'
                : 'rotateX(55deg)',
              transition: 'transform 42ms linear',
            }}
          >
            <span
              className={`absolute inset-x-0 ${
                isUpperDropping ? 'top-0' : 'bottom-0'
              } h-[200%] flex items-center justify-center font-mono-mac font-bold leading-none text-xs sm:text-sm md:text-base`}
            >
              {isUpperDropping ? previousGlyph : displayGlyph}
            </span>
          </div>
        )}

        {/* 4. CRISP 1PX HORIZONTAL CENTER HINGE SEAM */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[var(--fred-border)] ${
            isBlank ? 'opacity-30' : 'opacity-65'
          }`}
        />

        {/* 5. TINY 2PX LEFT & RIGHT MECHANICAL HINGE NOTCHES */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-[3px] bg-[var(--fred-border)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[2px] h-[3px] bg-[var(--fred-border)]"
        />
      </div>
    );
  }
);

SplitFlapTile.displayName = 'SplitFlapTile';

/**
 * Native Web Audio API synthesizer for Character-by-Character Split-Flap Matrix
 * Zero external audio files (.mp3/.wav).
 * Synthesizes:
 * - Throttled Density Clatter: Crisp 14–18ms band-pass filtered noise bursts scaled to the number of actively flipping character tiles.
 * - Final Settle Double-Clack: Decisive mechanical latch when the last character tile locks into place.
 */
class SplitFlapMatrixAudioSynth {
  private ctx: AudioContext | null = null;
  private lastTickTimeMs = 0;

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
   * Throttled density clatter synchronized to the number of tiles currently flipping
   */
  public playDensityClatter(activeFlippingTiles: number): void {
    if (activeFlippingTiles <= 0) return;
    const nowMs = performance.now();
    // Throttle to max 1 burst every 36ms to prevent distortion while keeping dense chatter
    if (nowMs - this.lastTickTimeMs < 36) return;
    this.lastTickTimeMs = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Density factor (0.2 when 1-2 tiles remain, 1.0 when 25+ tiles are fluttering at once)
    const density = Math.min(1, Math.max(0.22, activeFlippingTiles / 28));
    const subClicks = activeFlippingTiles > 18 ? 2 : 1;

    for (let c = 0; c < subClicks; c++) {
      const offset = c * 0.016;
      const start = now + offset;
      const dur = 0.015;
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.pow(1 - i / bufferSize, 2.3);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const jitter = (Math.random() - 0.5) * 340;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(
        Math.max(950, Math.min(2200, 1480 + jitter)),
        start
      );
      filter.Q.setValueAtTime(2.5, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.055 + density * 0.085, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noiseSource.start(start);
    }
  }

  /**
   * Decisive double-clack when the final character tile settles into CITA FIJADA
   */
  public playFinalSettleClack(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const hits = [
      { offset: 0, freq: 920, gain: 0.14 },
      { offset: 0.042, freq: 690, gain: 0.19 },
    ];

    hits.forEach((h) => {
      const start = now + h.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(h.freq, start);
      osc.frequency.exponentialRampToValueAtTime(160, start + 0.03);

      gain.gain.setValueAtTime(h.gain, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.034);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export type SplitFlapBoardState = 'idle' | 'flipping' | 'locked';

interface TileAnimationCell {
  currentChar: string;
  prevChar: string;
  targetChar: string;
  startTick: number;
  spinSteps: number;
  drumStartIndex: number;
  isFlipping: boolean;
  flipPhase: number;
}

export const QuotesEditorialSection: React.FC<QuotesEditorialSectionProps> = ({
  hidden = false,
  onShowToast,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<
    'Todos' | CuratedQuoteItem['theme']
  >('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 1. Single Newest Quote (isNew: true) for the top exclusive NUEVA card
  const newestQuote = useMemo(
    () =>
      INITIAL_CURATED_QUOTES.find((q) => q.isNew) || INITIAL_CURATED_QUOTES[0],
    []
  );

  // 2. Responsive Column Count for the Split-Flap Matrix (ResizeObserver)
  const matrixWrapperRef = useRef<HTMLDivElement | null>(null);
  const [matrixCols, setMatrixCols] = useState<number>(26);

  useEffect(() => {
    const el = matrixWrapperRef.current;
    if (!el) return;

    const updateColumnsFromWidth = (width: number) => {
      if (width <= 0) return;
      if (width < 430) {
        setMatrixCols(14);
      } else if (width < 640) {
        setMatrixCols(20);
      } else {
        setMatrixCols(26);
      }
    };

    updateColumnsFromWidth(el.getBoundingClientRect().width);

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          updateColumnsFromWidth(entry.contentRect.width);
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, []);

  // 3. Split-Flap Board States
  const [boardState, setBoardState] = useState<SplitFlapBoardState>('locked');
  const [activeQuoteIndex, setActiveQuoteIndex] = useState<number>(1);
  const [shownIdsInSession, setShownIdsInSession] = useState<string[]>([
    INITIAL_CURATED_QUOTES[1]?.id || INITIAL_CURATED_QUOTES[0].id,
  ]);
  const [copiedBoardQuote, setCopiedBoardQuote] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const activeBoardQuote =
    INITIAL_CURATED_QUOTES[activeQuoteIndex] ||
    INITIAL_CURATED_QUOTES[1] ||
    INITIAL_CURATED_QUOTES[0];

  // Build target matrix for current quote and current column count
  const targetMatrix = useMemo(
    () =>
      buildWordAwareSplitFlapMatrix(
        activeBoardQuote,
        activeQuoteIndex,
        matrixCols
      ),
    [activeBoardQuote, activeQuoteIndex, matrixCols]
  );

  // Live 2D grid of character tiles rendered on the board
  const [tileGrid, setTileGrid] = useState<TileAnimationCell[][]>(() =>
    targetMatrix.rows.map((rowStr) =>
      Array.from(rowStr).map((ch) => ({
        currentChar: ch,
        prevChar: ch,
        targetChar: ch,
        startTick: 0,
        spinSteps: 0,
        drumStartIndex: Math.max(0, DRUM_CHARS.indexOf(ch)),
        isFlipping: false,
        flipPhase: 0,
      }))
    )
  );

  const synthRef = useRef<SplitFlapMatrixAudioSynth | null>(null);
  const flipIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveGridRef = useRef<TileAnimationCell[][]>(tileGrid);
  liveGridRef.current = tileGrid;

  const clearFlipInterval = useCallback(() => {
    if (flipIntervalRef.current) {
      clearInterval(flipIntervalRef.current);
      flipIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    synthRef.current = new SplitFlapMatrixAudioSynth();
    return () => {
      clearFlipInterval();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, [clearFlipInterval]);

  // Synchronize grid immediately when viewport column count changes
  const prevColsRef = useRef<number>(matrixCols);
  useEffect(() => {
    if (prevColsRef.current !== matrixCols) {
      prevColsRef.current = matrixCols;
      clearFlipInterval();
      setBoardState('locked');
      const fresh = buildWordAwareSplitFlapMatrix(
        activeBoardQuote,
        activeQuoteIndex,
        matrixCols
      );
      const nextCells = fresh.rows.map((rowStr) =>
        Array.from(rowStr).map((ch) => ({
          currentChar: ch,
          prevChar: ch,
          targetChar: ch,
          startTick: 0,
          spinSteps: 0,
          drumStartIndex: Math.max(0, DRUM_CHARS.indexOf(ch)),
          isFlipping: false,
          flipPhase: 0,
        }))
      );
      liveGridRef.current = nextCells;
      setTileGrid(nextCells);
    }
  }, [matrixCols, activeBoardQuote, activeQuoteIndex, clearFlipInterval]);

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_CURATED_QUOTES.filter((item) => {
      const matchesTheme =
        selectedTheme === 'Todos' || item.theme === selectedTheme;
      const matchesQuery =
        !q ||
        item.text.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.theme.toLowerCase().includes(q);
      return matchesTheme && matchesQuery;
    });
  }, [selectedTheme, searchQuery]);

  // Trigger Organic Character-by-Character Cascading Split-Flap Wave (~1.9s)
  const handleTriggerSplitFlap = useCallback(
    (forcedTargetIndex?: number) => {
      if (boardState === 'flipping' || INITIAL_CURATED_QUOTES.length === 0) {
        return;
      }
      clearFlipInterval();

      let winnerIndex = 0;
      let resetSession = false;

      if (
        typeof forcedTargetIndex === 'number' &&
        forcedTargetIndex >= 0 &&
        forcedTargetIndex < INITIAL_CURATED_QUOTES.length
      ) {
        winnerIndex = forcedTargetIndex;
      } else {
        const unshown = INITIAL_CURATED_QUOTES.map((q, idx) => ({
          id: q.id,
          idx,
        })).filter(
          (item) =>
            !shownIdsInSession.includes(item.id) &&
            item.idx !== activeQuoteIndex
        );

        if (unshown.length > 0) {
          const picked = unshown[Math.floor(Math.random() * unshown.length)];
          winnerIndex = picked.idx;
        } else {
          resetSession = true;
          const otherIndices = INITIAL_CURATED_QUOTES.map((_, idx) => idx).filter(
            (idx) => idx !== activeQuoteIndex
          );
          winnerIndex =
            otherIndices[Math.floor(Math.random() * otherIndices.length)] ?? 0;
        }
      }

      const winnerQuote = INITIAL_CURATED_QUOTES[winnerIndex];
      const nextMatrix = buildWordAwareSplitFlapMatrix(
        winnerQuote,
        winnerIndex,
        matrixCols
      );

      setActiveQuoteIndex(winnerIndex);

      // Respect prefers-reduced-motion: jump directly to target characters
      if (prefersReducedMotion()) {
        const directGrid = nextMatrix.rows.map((rowStr) =>
          Array.from(rowStr).map((ch) => ({
            currentChar: ch,
            prevChar: ch,
            targetChar: ch,
            startTick: 0,
            spinSteps: 0,
            drumStartIndex: Math.max(0, DRUM_CHARS.indexOf(ch)),
            isFlipping: false,
            flipPhase: 0,
          }))
        );
        liveGridRef.current = directGrid;
        setTileGrid(directGrid);
        setBoardState('locked');
        setShownIdsInSession((prev) =>
          resetSession
            ? [winnerQuote.id]
            : prev.includes(winnerQuote.id)
              ? prev
              : [...prev, winnerQuote.id]
        );
        if (soundEnabled && synthRef.current) {
          synthRef.current.playFinalSettleClack();
        }
        return;
      }

      // Build initial per-character animation schedule
      const totalRows = nextMatrix.rows.length;
      const authorRowIdx = nextMatrix.authorRowIndex;
      const randomSeed = Math.floor(Math.random() * 37);
      const currentSnapshot = liveGridRef.current;

      const scheduledGrid: TileAnimationCell[][] = nextMatrix.rows.map(
        (targetRowStr, rIdx) => {
          const prevRowCells = currentSnapshot[rIdx] || [];
          return Array.from(targetRowStr).map((targetChar, cIdx) => {
            const prevChar = prevRowCells[cIdx]?.currentChar ?? ' ';
            // Smart Idle Tiles: blank -> blank stays completely still and quiet
            const staysBlank = prevChar === ' ' && targetChar === ' ';

            if (staysBlank) {
              return {
                currentChar: ' ',
                prevChar: ' ',
                targetChar: ' ',
                startTick: 0,
                spinSteps: 0,
                drumStartIndex: 0,
                isFlipping: false,
                flipPhase: 0,
              };
            }

            // Staggered wave start by row & column; bottom author row starts slightly later so it locks ~200ms after quote rows
            const isAuthor = rIdx === authorRowIdx;
            const waveDelay = isAuthor
              ? Math.floor(totalRows * 1.4 + 4 + cIdx * 0.32)
              : Math.floor(rIdx * 1.35 + cIdx * 0.28 + ((rIdx + cIdx) % 2));

            // 6 to 16 intermediate drum characters per tile with organic cell variance
            const spinSteps =
              6 + ((rIdx * 11 + cIdx * 17 + randomSeed) % 11);

            const drumIdx = Math.max(0, DRUM_CHARS.indexOf(prevChar));

            return {
              currentChar: prevChar,
              prevChar,
              targetChar,
              startTick: waveDelay,
              spinSteps,
              drumStartIndex: drumIdx,
              isFlipping: waveDelay === 0,
              flipPhase: 0,
            };
          });
        }
      );

      setBoardState('flipping');
      liveGridRef.current = scheduledGrid;
      setTileGrid(scheduledGrid);

      let currentTick = 0;
      flipIntervalRef.current = setInterval(() => {
        currentTick += 1;
        let activeFlippingCount = 0;
        let pendingFutureCount = 0;

        const nextGrid = liveGridRef.current.map((rowCells) =>
          rowCells.map((cell) => {
            if (cell.spinSteps === 0) {
              return cell;
            }

            const endTick = cell.startTick + cell.spinSteps;

            if (currentTick < cell.startTick) {
              pendingFutureCount += 1;
              return cell;
            }

            if (currentTick >= endTick) {
              if (!cell.isFlipping && cell.currentChar === cell.targetChar) {
                return cell;
              }
              return {
                ...cell,
                prevChar: cell.currentChar,
                currentChar: cell.targetChar,
                isFlipping: false,
                flipPhase: 0,
              };
            }

            // Actively cycling through the Spanish mechanical drum
            activeFlippingCount += 1;
            const stepInSpin = currentTick - cell.startTick;
            const drumChar =
              DRUM_CHARS[
                (cell.drumStartIndex + stepInSpin * 3 + 1) %
                  DRUM_CHARS.length
              ] || 'A';

            return {
              ...cell,
              prevChar: cell.currentChar,
              currentChar: drumChar,
              isFlipping: true,
              flipPhase: stepInSpin,
            };
          })
        );

        liveGridRef.current = nextGrid;
        setTileGrid(nextGrid);

        if (soundEnabled && synthRef.current && activeFlippingCount > 0) {
          synthRef.current.playDensityClatter(activeFlippingCount);
        }

        // All tiles have settled into their final target characters
        if (activeFlippingCount === 0 && pendingFutureCount === 0) {
          clearFlipInterval();
          setBoardState('locked');
          setShownIdsInSession((prev) =>
            resetSession
              ? [winnerQuote.id]
              : prev.includes(winnerQuote.id)
                ? prev
                : [...prev, winnerQuote.id]
          );
          if (soundEnabled && synthRef.current) {
            synthRef.current.playFinalSettleClack();
          }
        }
      }, 52);
    },
    [
      boardState,
      clearFlipInterval,
      shownIdsInSession,
      activeQuoteIndex,
      matrixCols,
      soundEnabled,
    ]
  );

  const handleCopyQuote = async (
    quote: CuratedQuoteItem,
    isFromBoard = false
  ) => {
    const cleanText = quote.text.replace(/^[“"]|[”"]$/g, '');
    const formatted = `"${cleanText}" — ${quote.author}`;
    try {
      await copyTextToClipboard(formatted);
    } catch {
      // Fallback already handled in copyTextToClipboard
    }
    if (isFromBoard) {
      setCopiedBoardQuote(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedBoardQuote(false);
      }, 1800);
    }
    onShowToast('Frase copiada al portapapeles');
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && synthRef.current) {
      synthRef.current.playDensityClatter(8);
    }
  };

  const isFlipping = boardState === 'flipping';
  const isLocked = boardState === 'locked';
  const currentDispatchCode = formatBoardDispatchCode(activeQuoteIndex);

  return (
    <div
      id="section-quotes"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.quotes.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              {filteredQuotes.length} frases seleccionadas
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Quotes</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí las frases que acompañan nuestro día a día
          </p>
        </div>
      </div>

      {/* 1. EXCLUSIVE "NUEVA" BADGE (Most Recent Quote Only) */}
      <section
        id="quote-nueva-highlight"
        aria-label="Cita más reciente"
        className="fred-console-frame rounded-md overflow-hidden relative"
      >
        <div className="px-3.5 py-2 border-b-2 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs border-[var(--fred-border)] bg-[var(--fred-pad-idle)]">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Crisp 1-Bit Retro Pixelated Flag/Ribbon Badge labeled NUEVA */}
            <div
              id="bandera-quote-nueva"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 rounded-sm font-pixel text-[11px] tracking-wide bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)] border-[var(--fred-border)] shadow-[2px_2px_0px_var(--fred-border)]"
            >
              <span aria-hidden="true">★</span>
              <span>NUEVA</span>
            </div>
            <span className="font-bold text-[var(--fred-ink-dark)]">
              Cita más reciente incorporada al archivo
            </span>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded fred-tag-pill">
            {newestQuote.theme}
          </span>
        </div>

        <blockquote className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--fred-surface)]">
          <div className="space-y-2 max-w-3xl">
            <p
              id="newest-quote-text"
              className="font-mono-mac text-sm sm:text-base leading-relaxed font-bold text-[var(--fred-ink-dark)]"
            >
              {newestQuote.text}
            </p>
            <footer className="font-mono-mac text-xs text-[var(--fred-ink-muted)]">
              <cite className="font-bold not-italic text-[var(--fred-ink-dark)]">
                — {newestQuote.author}
              </cite>
              <span> • {newestQuote.source}</span>
            </footer>
          </div>

          <button
            id="btn-copy-newest-quote"
            type="button"
            onClick={() => handleCopyQuote(newestQuote, false)}
            className="fred-btn-secondary px-3.5 py-2 text-xs font-mono-mac font-bold shrink-0 self-start md:self-center"
          >
            Copiar cita
          </button>
        </blockquote>
      </section>

      {/* 2. SIGNATURE INTERACTIVE MODULE: "Tablero Split-Flap · Archivo de Quotes" (Character-by-Character Solari Matrix) */}
      <section
        id="tablero-split-flap-window"
        aria-label="Tablero Split-Flap Archivo de Quotes"
        className="fred-console-frame rounded-md overflow-hidden"
      >
        {/* Classic Mac Window Titlebar */}
        <div className="fred-titlebar px-3 py-1.5 flex items-center justify-between">
          <div
            className="w-3.5 h-3.5 border-2 rounded-sm shrink-0 bg-[var(--fred-surface)] border-[var(--fred-border)]"
            aria-hidden="true"
          />
          <span className="fred-title-pill px-3 py-0.5 text-xs font-mono-mac font-bold rounded-sm">
            Tablero Split-Flap · Archivo de Quotes
          </span>
          <div className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Pure CSS 1-Bit Mechanical Split-Flap Character Matrix Board Chassis */}
          <div
            id="split-flap-board-chassis"
            ref={matrixWrapperRef}
            data-board-state={boardState}
            onClick={() => {
              if (!isFlipping) handleTriggerSplitFlap();
            }}
            title="Haz clic en el tablero para rotar las tablillas carácter por carácter"
            className="border-2 rounded-md border-[var(--fred-border)] bg-[var(--fred-surface)] shadow-[5px_5px_0px_var(--fred-border)] overflow-hidden cursor-pointer select-none"
          >
            {/* Slim Mechanical Header Strip: Status Left + Archive Counter Right */}
            <div className="px-3.5 sm:px-5 py-2.5 border-b-2 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--fred-ink-muted)]">
                  ESTADO:
                </span>
                <span
                  id="splitflap-status-badge"
                  className={`px-2.5 py-0.5 border-2 rounded-sm font-pixel text-[10px] sm:text-xs tracking-wide border-[var(--fred-border)] ${
                    isLocked
                      ? 'bg-[var(--fred-pad-winner)] text-[var(--fred-ink-light)]'
                      : isFlipping
                        ? 'bg-[var(--fred-pad-spin)] text-[var(--fred-ink-light)]'
                        : 'bg-[var(--fred-surface)] text-[var(--fred-ink-dark)]'
                  }`}
                >
                  {isLocked
                    ? '★ CITA FIJADA'
                    : isFlipping
                      ? '◌ ROTANDO TABLILLAS...'
                      : '○ EN ESPERA'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  id="splitflap-dispatch-code"
                  className="font-pixel text-[10px] px-2 py-0.5 border border-[var(--fred-border)] bg-[var(--fred-surface)] text-[var(--fred-ink-dark)] rounded-sm"
                >
                  {currentDispatchCode}
                </span>
                <span
                  id="splitflap-archive-counter"
                  className="font-bold px-2.5 py-0.5 rounded fred-tag-pill text-[11px]"
                >
                  {INITIAL_CURATED_QUOTES.length} citas en rotación
                </span>
              </div>
            </div>

            {/* Character-by-Character Mechanical Split-Flap Matrix Grid (Screen-Reader Accessible Quote + Visual Flap Matrix) */}
            <div
              className="sr-only"
              aria-live="polite"
              id="splitflap-accessible-readout"
            >
              {activeBoardQuote.text} — {activeBoardQuote.author} (
              {activeBoardQuote.source})
            </div>

            <div
              id="split-flap-character-matrix"
              className="p-3 sm:p-4 bg-[var(--fred-surface)] space-y-1.5"
            >
              {tileGrid.map((rowCells, rowIdx) => {
                const isAuthorRow = rowIdx === tileGrid.length - 1;
                return (
                  <div
                    key={rowIdx}
                    data-matrix-row={rowIdx}
                    className={`grid gap-[3px] sm:gap-1 ${
                      isAuthorRow
                        ? 'pt-2 mt-1 border-t-2 border-dashed border-[var(--fred-border)]'
                        : ''
                    }`}
                    style={{
                      gridTemplateColumns: `repeat(${rowCells.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {rowCells.map((cell, colIdx) => (
                      <SplitFlapTile
                        key={`${rowIdx}-${colIdx}`}
                        char={cell.currentChar}
                        prevChar={cell.prevChar}
                        isFlipping={cell.isFlipping}
                        flipPhase={cell.flipPhase}
                        isAuthorRow={isAuthorRow}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Slim Metadata Footer Strip Below Matrix */}
            <div className="px-3.5 sm:px-5 py-2 border-t-2 border-[var(--fred-border)] bg-[var(--fred-pad-idle)] flex flex-wrap items-center justify-between gap-2 font-mono-mac text-[11px] text-[var(--fred-ink-dark)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">
                  — {activeBoardQuote.author}
                </span>
                <span className="text-[var(--fred-ink-muted)]">
                  • {activeBoardQuote.source}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded font-bold fred-tag-pill text-[10px]">
                {activeBoardQuote.theme}
              </span>
            </div>
          </div>

          {/* 3. Bottom Control Bar: CAMBIAR TABLERO + COPIAR CITA + SONIDO: SÍ / NO */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 font-mono-mac">
            <button
              id="btn-splitflap-change"
              type="button"
              disabled={isFlipping}
              onClick={() => handleTriggerSplitFlap()}
              className="sm:col-span-5 fred-btn-primary py-2.5 px-4 text-xs font-pixel tracking-wide flex items-center justify-center gap-2"
            >
              <span>
                {isFlipping ? 'ROTANDO TABLERO...' : '↻ CAMBIAR TABLERO'}
              </span>
            </button>

            <button
              id="btn-splitflap-copy"
              type="button"
              disabled={isFlipping}
              onClick={() => handleCopyQuote(activeBoardQuote, true)}
              className="sm:col-span-4 fred-btn-secondary py-2.5 px-4 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>{copiedBoardQuote ? '★ ¡Copiada!' : 'COPIAR CITA'}</span>
            </button>

            <button
              id="btn-splitflap-sound"
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              className="sm:col-span-3 fred-btn-secondary py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>♪ SONIDO: {soundEnabled ? 'SÍ' : 'NO'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. EXISTING ARCHIVE LIST BELOW THE SPLIT-FLAP BOARD */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 pb-3 border-[var(--mac-border)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono-mac text-xs font-bold uppercase tracking-wider mr-1">
              Filtrar galería por tema:
            </span>
            {QUOTE_THEMES.map((t) => {
              const isActive = selectedTheme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTheme(t)}
                  className={`mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold ${
                    isActive ? 'mac-chip-active' : ''
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto">
            <input
              id="input-search-quotes"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar autor o palabra..."
              aria-label="Buscar cita por autor o palabra"
              className="mac-input px-3 py-1 text-xs font-mono-mac w-full sm:w-52"
            />
          </div>
        </div>

        {/* Editorial Quotes Gallery (Without NUEVA badge on archive cards) */}
        <div id="quotes-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredQuotes.map((quote) => {
            const archiveIdx = INITIAL_CURATED_QUOTES.findIndex(
              (q) => q.id === quote.id
            );
            const isDisplayedOnBoard =
              !isFlipping && activeBoardQuote.id === quote.id;

            return (
              <article
                key={quote.id}
                className={`p-4 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)] ${
                  isDisplayedOnBoard ? 'ring-2 ring-[var(--mac-border)]' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono-mac text-[10px]">
                    <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                      {quote.theme}
                    </span>
                    <span className="font-pixel text-[10px] opacity-75">
                      {formatBoardDispatchCode(
                        archiveIdx >= 0 ? archiveIdx : 0
                      )}
                    </span>
                  </div>
                  <p className="font-mono-mac text-xs sm:text-sm leading-relaxed font-medium">
                    {quote.text}
                  </p>
                </div>

                <div className="pt-2.5 border-t flex items-center justify-between gap-2 font-mono-mac text-[11px] border-[var(--mac-border)]">
                  <div className="truncate">
                    <strong>— {quote.author}</strong>
                    <span className="opacity-75 block text-[10px] truncate">
                      {quote.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isFlipping}
                      onClick={() => {
                        if (archiveIdx >= 0) {
                          handleTriggerSplitFlap(archiveIdx);
                        }
                      }}
                      className="mac-btn px-2 py-1 text-[10px]"
                    >
                      En tablero
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyQuote(quote, false)}
                      aria-label={`Copiar frase de ${quote.author}`}
                      className="mac-btn px-2.5 py-1 text-[10px] font-semibold"
                    >
                      Copiar frase
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
