import React, { useState, useEffect } from 'react';
import { GuestbookEntry } from '../data/defaults';
import { GUESTBOOK_STAMPS, MainSpriteKey, SPRITES } from '../data/sprites';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from './ui/SpritePreview';

export interface GuestbookSectionProps {
  hidden?: boolean;
  entries: GuestbookEntry[];
  nickname: string;
  onAddEntry: (name: string, stamp: MainSpriteKey, msg: string) => void;
  theme: MacTheme;
}

export const GuestbookSection: React.FC<GuestbookSectionProps> = ({
  hidden = false,
  entries,
  nickname,
  onAddEntry,
  theme,
}) => {
  const [nameInput, setNameInput] = useState<string>(nickname || '');
  const [msgInput, setMsgInput] = useState<string>('');
  const [selectedStamp, setSelectedStamp] = useState<MainSpriteKey>('macDog');

  useEffect(() => {
    if (nickname && !nameInput) {
      setNameInput(nickname);
    }
  }, [nickname, nameInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = nameInput.trim();
    const msg = msgInput.trim();
    if (!name || !msg) return;
    onAddEntry(name, selectedStamp, msg);
    setMsgInput('');
  };

  return (
    <div
      id="section-visitas"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-pixel text-xl sm:text-2xl">Libro de Visitas</h2>
          <p className="text-xs sm:text-sm mt-1 text-[var(--mac-muted)]">
            Deja un saludo, recomienda un libro o comenta el último videoblog con un sello pixelado.
          </p>
        </div>
        <span className="font-mono-mac text-xs px-2.5 py-1 border rounded-md border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <span id="guestbook-count">{entries.length}</span> firmas
        </span>
      </div>

      <form
        id="guestbook-form"
        onSubmit={handleSubmit}
        className="p-4 border-2 rounded-md flex flex-col gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            id="gb-name-input"
            type="text"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Tu nombre o nickname..."
            aria-label="Tu nombre o nickname"
            className="sm:col-span-4 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
            required
          />
          <input
            id="gb-msg-input"
            type="text"
            maxLength={160}
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Deja un saludo o recomienda un libro..."
            aria-label="Deja un saludo o recomienda un libro"
            className="sm:col-span-8 px-3 py-2 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
            required
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono-mac text-[11px] font-bold">
              Elige tu sello:
            </span>
            <div id="gb-stamp-picker" className="flex items-center gap-1.5">
              {GUESTBOOK_STAMPS.map((key) => {
                const sprite = SPRITES[key];
                const isSelected = key === selectedStamp;
                return (
                  <button
                    key={key}
                    type="button"
                    title={sprite.label}
                    aria-label={`Sello ${sprite.label}`}
                    onClick={() => setSelectedStamp(key)}
                    className={`mac-btn p-1 flex items-center justify-center ${
                      isSelected ? 'mac-chip-active' : ''
                    }`}
                  >
                    <SpritePreview
                      spriteKey={key}
                      theme={theme}
                      width={24}
                      height={24}
                      className="w-6 h-6"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="mac-btn-primary px-4 py-2 text-xs font-mono-mac font-semibold"
          >
            Firmar libro
          </button>
        </div>
      </form>

      <div id="guestbook-list" className="flex flex-col gap-3">
        {entries.map((entry, idx) => {
          const validStamp: MainSpriteKey =
            entry.stamp in SPRITES ? entry.stamp : 'macDog';
          return (
            <article
              key={`${entry.name}-${idx}`}
              className="p-3.5 border-2 rounded-md flex items-start gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <div className="p-1.5 border rounded-md shrink-0 border-[var(--mac-border)] bg-[var(--mac-surface)]">
                <SpritePreview
                  spriteKey={validStamp}
                  theme={theme}
                  width={32}
                  height={32}
                  className="w-8 h-8"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2 font-mono-mac text-xs">
                  <strong>{entry.name}</strong>
                  <span className="text-[10px] opacity-75">{entry.date}</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">{entry.msg}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
