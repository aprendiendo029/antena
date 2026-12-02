import React, { useState } from 'react';
import { NoteItem } from '../data/defaults';

export interface NotesSectionProps {
  hidden?: boolean;
  notes: NoteItem[];
  onAddNote: (text: string) => void;
}

export const NotesSection: React.FC<NotesSectionProps> = ({
  hidden = false,
  notes,
  onAddNote,
}) => {
  const [noteInput, setNoteInput] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = noteInput.trim();
    if (!val) return;
    onAddNote(val);
    setNoteInput('');
  };

  return (
    <div
      id="section-notas"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl">Notas</h2>
          <p className="text-xs sm:text-sm mt-1 text-[var(--mac-muted)]">
            Apuntes breves, bitácora de paseos e ideas rápidas.
          </p>
        </div>
        <span className="font-mono-mac text-xs px-2.5 py-1 border rounded-md border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <span id="notes-count">{notes.length}</span> entradas
        </span>
      </div>

      {/* Quick Form to Add Note */}
      <form id="note-form" onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          id="note-input"
          type="text"
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="Escribe una nueva nota corta..."
          aria-label="Escribe una nueva nota corta"
          className="flex-1 px-3 py-2 text-xs sm:text-sm font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
          required
        />
        <button
          type="submit"
          className="mac-btn-primary px-4 py-2 text-xs font-mono-mac font-semibold shrink-0"
        >
          + Guardar nota
        </button>
      </form>

      <div id="notes-list" className="flex flex-col gap-3">
        {notes.map((note, idx) => (
          <article
            key={`${note.date}-${idx}`}
            className="p-3.5 border-2 rounded-md flex items-start justify-between gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
          >
            <p className="text-xs sm:text-sm leading-relaxed">{note.text}</p>
            <span className="font-mono-mac text-[10px] font-bold shrink-0 px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)]">
              {note.date}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
};
