import React, { useState, useMemo } from 'react';
import {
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

const REVIEW_CATEGORIES: ('Todas' | BookReviewItem['category'])[] = [
  'Todas',
  'Diseño y Tecnología',
  'Naturaleza y Ensayo',
];

function renderPixelStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

export const ResenasSection: React.FC<ResenasSectionProps> = ({
  hidden = false,
  theme,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todas' | BookReviewItem['category']
  >('Todas');
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(
    INITIAL_BOOK_REVIEWS[0]?.id || null
  );

  const filteredReviews = useMemo(() => {
    if (selectedCategory === 'Todas') return INITIAL_BOOK_REVIEWS;
    return INITIAL_BOOK_REVIEWS.filter((r) => r.category === selectedCategory);
  }, [selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedReviewId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      id="section-resenas"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.resenas.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              {filteredReviews.length} libros reseñados
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Reseñas</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí las reseñas de los libros que nos han gustado
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {REVIEW_CATEGORIES.map((cat) => {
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
      </div>

      {/* Book Review Cards */}
      <div id="resenas-list" className="grid grid-cols-1 gap-4">
        {filteredReviews.map((book) => {
          const isExpanded = expandedReviewId === book.id;
          return (
            <article
              key={book.id}
              className="p-4 sm:p-5 border-2 rounded-md flex flex-col gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 border-2 rounded-md shrink-0 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                    <SpritePreview
                      spriteKey={book.sprite}
                      theme={theme}
                      width={36}
                      height={36}
                      className="w-9 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[11px]">
                      <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                        {book.category}
                      </span>
                      <span className="opacity-75">{book.year}</span>
                    </div>
                    <h3 className="font-pixel text-base sm:text-lg leading-snug pt-0.5">
                      {book.title}
                    </h3>
                    <p className="font-mono-mac text-xs font-bold text-[var(--mac-muted)]">
                      Autor: {book.author}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 font-mono-mac">
                  <span
                    className="text-xs font-bold px-2.5 py-1 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]"
                    aria-label={`Calificación ${book.rating} de 5`}
                  >
                    {renderPixelStars(book.rating)} ({book.rating}/5)
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleExpand(book.id)}
                    className="mac-btn px-3 py-1 text-xs font-semibold"
                  >
                    {isExpanded ? 'Ocultar reseña ▲' : 'Leer reseña completa ▼'}
                  </button>
                </div>
              </div>

              {/* Key Takeaway Box */}
              <div className="p-3 border rounded-md font-mono-mac text-xs border-[var(--mac-border)] bg-[var(--mac-surface)]">
                <strong className="uppercase text-[10px] tracking-wider block mb-1 opacity-75">
                  Idea clave:
                </strong>
                <p className="leading-relaxed">{book.takeaway}</p>
              </div>

              {/* Expandable Full Review */}
              {isExpanded && (
                <div className="border-t-2 pt-4 space-y-3 text-xs sm:text-sm leading-relaxed border-[var(--mac-border)]">
                  {book.reviewParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                  <blockquote className="p-3 border-l-4 font-mono-mac text-xs italic border-[var(--mac-border)] bg-[var(--mac-surface)]">
                    {book.favoriteQuote}
                  </blockquote>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
