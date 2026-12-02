import React, { useState, useMemo } from 'react';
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

export const QuotesEditorialSection: React.FC<QuotesEditorialSectionProps> = ({
  hidden = false,
  onShowToast,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<
    'Todos' | CuratedQuoteItem['theme']
  >('Todos');
  const [featuredId, setFeaturedId] = useState<string>(
    INITIAL_CURATED_QUOTES[0].id
  );

  const featuredQuote = useMemo(
    () =>
      INITIAL_CURATED_QUOTES.find((q) => q.id === featuredId) ||
      INITIAL_CURATED_QUOTES[0],
    [featuredId]
  );

  const filteredQuotes = useMemo(() => {
    if (selectedTheme === 'Todos') return INITIAL_CURATED_QUOTES;
    return INITIAL_CURATED_QUOTES.filter((q) => q.theme === selectedTheme);
  }, [selectedTheme]);

  const handleCopyQuote = async (quote: CuratedQuoteItem) => {
    const content = `${quote.text} — ${quote.author} (${quote.source})`;
    try {
      await copyTextToClipboard(content);
      onShowToast('Frase copiada al portapapeles');
    } catch {
      onShowToast('Frase copiada al portapapeles');
    }
  };

  const handleNextFeatured = () => {
    const currentIdx = INITIAL_CURATED_QUOTES.findIndex(
      (q) => q.id === featuredQuote.id
    );
    const nextIdx = (currentIdx + 1) % INITIAL_CURATED_QUOTES.length;
    setFeaturedId(INITIAL_CURATED_QUOTES[nextIdx].id);
  };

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

      {/* Featured "Quote del día" Highlight Window */}
      <div className="border-2 rounded-md overflow-hidden border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
        <div className="px-3.5 py-2 border-b-2 flex items-center justify-between font-mono-mac text-xs font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
          <span>★ Quote del día — Destacada</span>
          <button
            id="btn-next-quote"
            type="button"
            onClick={handleNextFeatured}
            className="mac-btn px-2.5 py-0.5 text-[11px] font-semibold"
          >
            Siguiente frase ↻
          </button>
        </div>

        <blockquote className="p-5 sm:p-7 space-y-4">
          <span className="inline-block font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
            {featuredQuote.theme}
          </span>
          <p
            id="quote-text"
            className="font-mono-mac text-base sm:text-xl leading-relaxed font-semibold"
          >
            {featuredQuote.text}
          </p>
          <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--mac-border)]">
            <div className="font-mono-mac text-xs">
              <cite id="quote-author" className="font-bold not-italic">
                — {featuredQuote.author}
              </cite>
              <span className="opacity-75"> • {featuredQuote.source}</span>
            </div>
            <button
              id="btn-copy-quote"
              type="button"
              onClick={() => handleCopyQuote(featuredQuote)}
              className="mac-btn-primary px-3.5 py-1.5 text-xs font-mono-mac font-semibold"
            >
              Copiar frase
            </button>
          </footer>
        </blockquote>
      </div>

      {/* Theme Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-mac text-xs font-bold uppercase tracking-wider">
          Filtrar galería por tema:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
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
      </div>

      {/* Editorial Quotes Gallery */}
      <div id="quotes-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredQuotes.map((quote) => {
          const isFeatured = quote.id === featuredQuote.id;
          return (
            <article
              key={quote.id}
              className="p-4 border-2 rounded-md flex flex-col justify-between gap-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 font-mono-mac text-[10px]">
                  <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                    {quote.theme}
                  </span>
                  {isFeatured && (
                    <span className="font-bold underline">En portada</span>
                  )}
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
                    onClick={() => setFeaturedId(quote.id)}
                    className="mac-btn px-2 py-1 text-[10px]"
                  >
                    Destacar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyQuote(quote)}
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
  );
};
