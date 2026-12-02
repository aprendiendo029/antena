import React, { useState } from 'react';
import { BookItem, getCurrentReadingBook } from '../data/defaults';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from './ui/SpritePreview';

export interface NowWidgetProps {
  books: BookItem[];
  mood: string;
  onUpdateMood: (newMood: string) => void;
  theme: MacTheme;
}

export const NowWidget: React.FC<NowWidgetProps> = ({
  books,
  mood,
  onUpdateMood,
  theme,
}) => {
  const [moodInput, setMoodInput] = useState<string>('');
  const [isVlogOpen, setIsVlogOpen] = useState<boolean>(false);

  const currentBook = getCurrentReadingBook(books);

  const handleMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = moodInput.trim();
    if (!trimmed) return;
    onUpdateMood(trimmed);
    setMoodInput('');
  };

  return (
    <div className="border-2 rounded-md overflow-hidden border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
      <div className="px-3 py-1.5 border-b-2 flex items-center justify-between font-mono-mac text-[11px] font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
        <span>Acerca de Ahora — Estado del Blog</span>
        <span className="opacity-70">Live</span>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono-mac">
        {/* Currently Reading (synced live with Books) */}
        <div className="p-3 border rounded-md flex flex-col justify-between gap-2 border-[var(--mac-border)] bg-[var(--mac-surface)]">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold opacity-70">
              Leyendo ahora
            </span>
            <p id="now-book-title" className="font-bold leading-snug">
              {currentBook ? currentBook.title : 'Sin lecturas activas'}
            </p>
            <p id="now-book-author" className="text-[11px] text-[var(--mac-muted)]">
              {currentBook ? currentBook.author : '—'}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span>Progreso</span>
              <span id="now-book-pct">{currentBook ? `${currentBook.progress}%` : '0%'}</span>
            </div>
            <div className="mac-progress-track">
              <div
                id="now-book-bar"
                className="mac-progress-fill"
                style={{ width: `${currentBook ? currentBook.progress : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Latest Videoblog */}
        <div className="p-3 border rounded-md flex flex-col justify-between gap-2 border-[var(--mac-border)] bg-[var(--mac-surface)]">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold opacity-70">
              Último Videoblog
            </span>
            <div className="mac-dither-box border rounded p-2 flex items-center justify-between border-[var(--mac-border)]">
              <SpritePreview
                spriteKey="parkTree"
                theme={theme}
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <span className="text-[10px] font-bold px-1.5 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                08:42
              </span>
            </div>
            <p className="font-bold leading-snug">
              Caminata dominical y libros para leer en banca
            </p>
          </div>
          <button
            id="btn-toggle-vlog"
            type="button"
            onClick={() => setIsVlogOpen((prev) => !prev)}
            className="mac-btn px-2.5 py-1 text-[11px] font-semibold w-full text-center"
          >
            ▶ Ver resumen
          </button>
        </div>

        {/* Editable Current Mood */}
        <div className="p-3 border rounded-md flex flex-col justify-between gap-2 border-[var(--mac-border)] bg-[var(--mac-surface)]">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold opacity-70">
              En el parque / Mood
            </span>
            <p id="now-mood-text" className="leading-relaxed text-[var(--mac-ink)]">
              {mood}
            </p>
          </div>
          <form id="mood-form" onSubmit={handleMoodSubmit} className="flex gap-1.5">
            <input
              id="mood-input"
              type="text"
              maxLength={90}
              value={moodInput}
              onChange={(e) => setMoodInput(e.target.value)}
              placeholder="Actualizar mood..."
              aria-label="Actualizar mood"
              className="min-w-0 flex-1 px-2 py-1 text-[11px] border rounded outline-none border-[var(--mac-border)] bg-[var(--mac-surface-alt)] text-[var(--mac-ink)]"
            />
            <button
              type="submit"
              className="mac-btn px-2 py-1 text-[10px] font-bold shrink-0"
            >
              OK
            </button>
          </form>
        </div>
      </div>

      {/* Videoblog summary drawer */}
      {isVlogOpen && (
        <div id="vlog-drawer" className="px-4 pb-4">
          <div className="p-3 border-2 rounded-md text-xs font-mono-mac flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-[var(--mac-border)] bg-[var(--mac-surface)]">
            <p className="text-[var(--mac-muted)]">
              <strong className="text-[var(--mac-ink)]">
                Ep. 14 — Parques y Lectura:
              </strong>{' '}
              Recorrido matutino grabando aves, reseña exprés de <em>Walden</em> y
              notas sobre diseño lento.
            </p>
            <button
              id="btn-close-vlog"
              type="button"
              onClick={() => setIsVlogOpen(false)}
              className="mac-btn px-2 py-1 text-[10px] shrink-0"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
