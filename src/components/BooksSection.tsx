import React, { useState } from 'react';
import { BookItem, getBookStatusLabel } from '../data/defaults';

export interface BooksSectionProps {
  hidden?: boolean;
  books: BookItem[];
  onAddBook: (title: string, author: string) => void;
  onAdjustProgress: (index: number, delta: number) => void;
}

export const BooksSection: React.FC<BooksSectionProps> = ({
  hidden = false,
  books,
  onAddBook,
  onAdjustProgress,
}) => {
  const [titleInput, setTitleInput] = useState<string>('');
  const [authorInput, setAuthorInput] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = titleInput.trim();
    const author = authorInput.trim();
    if (!title || !author) return;
    onAddBook(title, author);
    setTitleInput('');
    setAuthorInput('');
  };

  return (
    <div
      id="section-libros"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl">Libros</h2>
          <p className="text-xs sm:text-sm mt-1 text-[var(--mac-muted)]">
            Base de datos de progreso de lectura (se sincroniza con el estado &quot;Ahora&quot; del Home).
          </p>
        </div>
        <span className="font-mono-mac text-xs px-2.5 py-1 border rounded-md border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <span id="books-count">{books.length}</span> libros
        </span>
      </div>

      {/* Form to Add a Book */}
      <form id="book-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          id="book-title-input"
          type="text"
          value={titleInput}
          onChange={(e) => setTitleInput(e.target.value)}
          placeholder="Título del libro..."
          aria-label="Título del libro"
          className="sm:col-span-5 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
          required
        />
        <input
          id="book-author-input"
          type="text"
          value={authorInput}
          onChange={(e) => setAuthorInput(e.target.value)}
          placeholder="Autor..."
          aria-label="Autor del libro"
          className="sm:col-span-4 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
          required
        />
        <button
          type="submit"
          className="sm:col-span-3 mac-btn-primary px-3 py-2 text-xs font-mono-mac font-semibold"
        >
          + Añadir libro
        </button>
      </form>

      <div id="books-list" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {books.map((book, idx) => {
          const statusLabel = getBookStatusLabel(book.progress);
          return (
            <article
              key={`${book.title}-${idx}`}
              className="p-4 border-2 rounded-md flex flex-col justify-between gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
                    {statusLabel}
                  </span>
                  <span className="font-mono-mac text-[11px] font-bold">
                    {book.progress}%
                  </span>
                </div>
                <h3 className="font-mono-mac text-sm font-bold pt-1">{book.title}</h3>
                <p className="text-xs text-[var(--mac-muted)]">{book.author}</p>
              </div>

              <div className="space-y-2">
                <div className="mac-progress-track">
                  <div
                    className="mac-progress-fill"
                    style={{ width: `${book.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 font-mono-mac text-[11px]">
                  <button
                    type="button"
                    onClick={() => onAdjustProgress(idx, -10)}
                    aria-label={`Restar 10% a ${book.title}`}
                    className="book-dec mac-btn px-2 py-0.5"
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustProgress(idx, 10)}
                    aria-label={`Sumar 10% a ${book.title}`}
                    className="book-inc mac-btn px-2 py-0.5"
                  >
                    +10%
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
