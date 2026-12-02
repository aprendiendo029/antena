import React, { useState, useMemo } from 'react';
import {
  ArticleItem,
  INITIAL_ARTICLES,
  SECTION_META,
} from '../data/blogContent';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface ApuntesSectionProps {
  hidden?: boolean;
  theme: MacTheme;
}

const ARTICLE_CATEGORIES: ('Todas' | ArticleItem['category'])[] = [
  'Todas',
  'Diseño Lento',
  'Parques y Ciudad',
  'Tecnología Retro',
  'Vida Cotidiana',
];

export const ApuntesSection: React.FC<ApuntesSectionProps> = ({
  hidden = false,
  theme,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<
    'Todas' | ArticleItem['category']
  >('Todas');
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INITIAL_ARTICLES.filter((art) => {
      const matchesCat =
        selectedCategory === 'Todas' || art.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div
      id="section-apuntes"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.apuntes.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              {filteredArticles.length} artículos
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Apuntes</h2>
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Aquí nuestros artículos y notas de tu interés
          </p>
        </div>
      </div>

      {/* Classic Macintosh Reading View when an article is opened */}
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
              ← Volver a la lista de Apuntes
            </button>
            <span className="mac-title-pill px-2.5 py-0.5 text-[11px] font-mono-mac font-bold rounded-sm truncate max-w-xs">
              Lectura.doc
            </span>
            <div className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>

          <div className="p-5 sm:p-8 space-y-5 bg-[var(--mac-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs">
              <span className="px-2.5 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                {activeArticle.category}
              </span>
              <div className="flex items-center gap-3 opacity-80">
                <span>{activeArticle.date}</span>
                <span>•</span>
                <span>{activeArticle.readingTime}</span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 border-2 rounded-md shrink-0 hidden sm:block border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                <SpritePreview
                  spriteKey={activeArticle.sprite}
                  theme={theme}
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-pixel text-lg sm:text-2xl leading-snug">
                  {activeArticle.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[var(--mac-muted)]">
                  {activeArticle.excerpt}
                </p>
              </div>
            </div>

            <div className="border-t-2 pt-5 space-y-4 text-sm sm:text-base leading-relaxed border-[var(--mac-border)]">
              {activeArticle.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="border-t-2 pt-4 flex items-center justify-between border-[var(--mac-border)]">
              <span className="font-mono-mac text-xs opacity-75">
                Fin del apunte • ANTENA.OS
              </span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="mac-btn-primary px-4 py-2 text-xs font-mono-mac font-semibold"
              >
                Cerrar lectura
              </button>
            </div>
          </div>
        </article>
      ) : (
        <>
          {/* Search & Category Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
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

            <div className="w-full sm:w-64">
              <input
                id="apuntes-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar artículo o tema..."
                aria-label="Buscar artículo o tema"
                className="w-full px-3 py-1.5 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface-alt)] text-[var(--mac-ink)]"
              />
            </div>
          </div>

          {/* Articles List/Grid */}
          {filteredArticles.length === 0 ? (
            <div className="p-8 border-2 rounded-md text-center font-mono-mac text-xs space-y-2 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              <p className="font-bold">
                No encontramos apuntes que coincidan con tu búsqueda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Todas');
                }}
                className="mac-btn px-3 py-1 text-[11px]"
              >
                Mostrar todos los apuntes
              </button>
            </div>
          ) : (
            <div
              id="apuntes-list"
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="p-4 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-mono-mac text-[11px]">
                      <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                        {article.category}
                      </span>
                      <span className="opacity-75">
                        {article.date} • {article.readingTime}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-pixel text-sm sm:text-base leading-snug">
                        {article.title}
                      </h3>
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

                  <div className="pt-2 border-t flex items-center justify-between border-[var(--mac-border)]">
                    <span className="font-mono-mac text-[11px] opacity-75">
                      Ensayo completo
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="mac-btn-primary px-3 py-1.5 text-xs font-mono-mac font-semibold"
                    >
                      Leer artículo →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
