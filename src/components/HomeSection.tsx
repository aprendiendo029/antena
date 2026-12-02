import React from 'react';
import { BookItem } from '../data/defaults';
import { MotifFilter, MainSpriteKey } from '../data/sprites';
import { MacTheme } from '../utils/theme';
import { NowWidget } from './NowWidget';
import { SpritePreview } from './ui/SpritePreview';

export interface HomeSectionProps {
  hidden?: boolean;
  books: BookItem[];
  mood: string;
  onUpdateMood: (newMood: string) => void;
  onSelectFilter: (filter: MotifFilter) => void;
  onShuffleGrid: () => void;
  onInspectSprites: () => void;
  theme: MacTheme;
}

const CATEGORY_CARDS: {
  filter: MotifFilter;
  title: string;
  sprite: MainSpriteKey;
  description: string;
}[] = [
  {
    filter: 'parks',
    title: '01. PARQUES',
    sprite: 'parkTree',
    description:
      'Áreas verdes, senderos arbolados y bancas tranquilas para leer y descansar.',
  },
  {
    filter: 'pets',
    title: '02. PERROS Y GATOS',
    sprite: 'macCat',
    description:
      'Personajes pixelados de perros, gatos, huellas y paseos cotidianos.',
  },
  {
    filter: 'birds',
    title: '03. PÁJAROS',
    sprite: 'macBird',
    description:
      'Aves posadas en ramas y compañía al aire libre entre los árboles.',
  },
];

export const HomeSection: React.FC<HomeSectionProps> = ({
  hidden = false,
  books,
  mood,
  onUpdateMood,
  onSelectFilter,
  onShuffleGrid,
  onInspectSprites,
  theme,
}) => {
  return (
    <div
      id="section-home"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-mac text-[11px] uppercase tracking-wider px-2.5 py-1 border rounded-md font-semibold border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          Estética Macintosh 1-Bit
        </span>
        <span className="font-mono-mac text-[11px] opacity-75">
          Tapete dinámico • 16×16 px
        </span>
      </div>

      <div className="space-y-3">
        <h1 className="font-pixel text-2xl sm:text-4xl leading-snug tracking-tight">
          Parques verdes, paseos y mascotas.
        </h1>
        <p className="text-sm sm:text-base leading-relaxed max-w-2xl text-[var(--mac-muted)]">
          Un blog y jardín digital con estética Macintosh clásica: reseñas de libros,
          videoblog, notas personales, quotes y un tapete pixelado en movimiento
          poblado por árboles, perros, gatos y pájaros.
        </p>
      </div>

      {/* Now Status Widget */}
      <NowWidget
        books={books}
        mood={mood}
        onUpdateMood={onUpdateMood}
        theme={theme}
      />

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          id="btn-inspect-sprites"
          type="button"
          onClick={onInspectSprites}
          className="mac-btn-primary px-4 py-2.5 text-xs sm:text-sm font-mono-mac font-semibold"
        >
          Explorar catálogo de píxeles
        </button>
        <button
          id="btn-shuffle-grid"
          type="button"
          onClick={onShuffleGrid}
          className="mac-btn px-4 py-2.5 text-xs sm:text-sm font-mono-mac font-semibold"
        >
          Reordenar tapete
        </button>
      </div>

      <div className="border-t-2 pt-5 border-[var(--mac-border)]">
        <p className="font-mono-mac text-xs font-bold uppercase tracking-wider mb-3">
          Explora los elementos del tapete
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CATEGORY_CARDS.map((card) => (
            <button
              key={card.filter}
              type="button"
              data-card-filter={card.filter}
              onClick={() => onSelectFilter(card.filter)}
              className="p-3.5 border-2 rounded-md flex flex-col gap-2 cursor-pointer transition-opacity hover:opacity-90 text-left border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <div className="w-full flex items-center justify-between">
                <span className="font-pixel text-xs">{card.title}</span>
                <SpritePreview
                  spriteKey={card.sprite}
                  theme={theme}
                  width={32}
                  height={32}
                  className="w-8 h-8"
                />
              </div>
              <p className="text-xs leading-relaxed text-[var(--mac-muted)]">
                {card.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
