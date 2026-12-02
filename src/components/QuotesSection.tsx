import React, { useState } from 'react';
import { formatQuoteText, QuoteItem } from '../data/defaults';

export interface QuotesSectionProps {
  hidden?: boolean;
  quotes: QuoteItem[];
  nickname: string;
  onAddQuote: (text: string, author: string) => void;
  onShowToast: (message: string) => void;
}

export const QuotesSection: React.FC<QuotesSectionProps> = ({
  hidden = false,
  quotes,
  nickname,
  onAddQuote,
  onShowToast,
}) => {
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);
  const [textInput, setTextInput] = useState<string>('');
  const [authorInput, setAuthorInput] = useState<string>('');

  const safeIndex = quotes.length > 0 ? currentQuoteIndex % quotes.length : 0;
  const activeQuote = quotes[safeIndex] || {
    text: '“La simplicidad es la máxima sofisticación.”',
    author: 'Leonardo da Vinci',
  };

  const handleNextQuote = () => {
    if (quotes.length === 0) return;
    setCurrentQuoteIndex((prev) => (prev + 1) % quotes.length);
  };

  const handleCopyQuote = async () => {
    const content = `${activeQuote.text} — ${activeQuote.author}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        const temp = document.createElement('textarea');
        temp.value = content;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      onShowToast('Quote copiada');
    } catch {
      onShowToast('Quote copiada');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatQuoteText(textInput);
    if (!formatted) return;
    const author = authorInput.trim() || nickname || 'Anónimo';
    onAddQuote(formatted, author);
    setCurrentQuoteIndex(0);
    setTextInput('');
    setAuthorInput('');
  };

  return (
    <div
      id="section-quotes"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl">Quotes</h2>
          <p className="text-xs sm:text-sm mt-1 text-[var(--mac-muted)]">
            Colección de frases favoritas. Añade las tuyas y guárdalas aquí.
          </p>
        </div>
        <button
          id="btn-next-quote"
          type="button"
          onClick={handleNextQuote}
          className="mac-btn px-3 py-1.5 text-xs font-mono-mac font-semibold"
        >
          Siguiente frase
        </button>
      </div>

      <blockquote className="p-6 border-2 rounded-md space-y-4 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
        <p
          id="quote-text"
          className="font-mono-mac text-base sm:text-lg leading-relaxed font-medium"
        >
          {activeQuote.text}
        </p>
        <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--mac-border)]">
          <cite id="quote-author" className="font-mono-mac text-xs font-bold not-italic">
            — {activeQuote.author}
          </cite>
          <button
            id="btn-copy-quote"
            type="button"
            onClick={handleCopyQuote}
            className="mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold"
          >
            Copiar quote
          </button>
        </footer>
      </blockquote>

      {/* Form to Add a Custom Quote */}
      <form id="quote-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          id="quote-text-input"
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Escribe tu frase favorita..."
          aria-label="Escribe tu frase favorita"
          className="sm:col-span-6 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
          required
        />
        <input
          id="quote-author-input"
          type="text"
          value={authorInput}
          onChange={(e) => setAuthorInput(e.target.value)}
          placeholder="Autor (opcional)..."
          aria-label="Autor de la frase (opcional)"
          className="sm:col-span-3 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
        />
        <button
          type="submit"
          className="sm:col-span-3 mac-btn-primary px-3 py-2 text-xs font-mono-mac font-semibold"
        >
          + Guardar quote
        </button>
      </form>

      <div id="quotes-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {quotes.map((q, idx) => {
          const isSelected = idx === safeIndex;
          return (
            <button
              key={`${q.author}-${idx}`}
              type="button"
              onClick={() => setCurrentQuoteIndex(idx)}
              className={`mac-btn p-3 text-left flex flex-col gap-1.5 ${
                isSelected ? 'mac-chip-active' : ''
              }`}
            >
              <span className="text-xs leading-snug">{q.text}</span>
              <span className="font-mono-mac text-[10px] opacity-75">
                — {q.author}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
