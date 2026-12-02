import React, { useState, useRef, useEffect } from 'react';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from './ui/SpritePreview';

export interface WelcomeBarProps {
  nickname: string;
  onSaveNickname: (name: string) => void;
  onClearNickname: () => void;
  theme: MacTheme;
}

function getTimeOfDayGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Buenos días';
  if (hr < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export const WelcomeBar: React.FC<WelcomeBarProps> = ({
  nickname,
  onSaveNickname,
  onClearNickname,
  theme,
}) => {
  const [inputVal, setInputVal] = useState<string>('');
  const [shouldFocusInput, setShouldFocusInput] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const greetingPrefix = getTimeOfDayGreeting();

  useEffect(() => {
    if (shouldFocusInput && !nickname && inputRef.current) {
      inputRef.current.focus();
      setShouldFocusInput(false);
    }
  }, [shouldFocusInput, nickname]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    onSaveNickname(trimmed);
  };

  const handleEditClick = () => {
    setInputVal(nickname);
    setShouldFocusInput(true);
    onClearNickname();
  };

  return (
    <section
      id="welcome-bar"
      className="mac-window px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      {!nickname ? (
        <form
          id="nickname-form"
          onSubmit={handleSubmit}
          className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <SpritePreview
              spriteKey="macPencil"
              theme={theme}
              width={28}
              height={28}
              className="w-7 h-7 shrink-0"
            />
            <p className="font-mono-mac text-xs sm:text-sm leading-snug">
              <strong>¡Hola!</strong> Escribe tu nickname para saludarte mientras navegas:
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={inputRef}
              id="nickname-input"
              type="text"
              maxLength={24}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Tu nickname..."
              aria-label="Tu nickname"
              className="w-40 sm:w-44 px-2.5 py-1.5 text-xs font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface-alt)] text-[var(--mac-ink)]"
              required
            />
            <button
              type="submit"
              className="mac-btn-primary px-3 py-1.5 text-xs font-mono-mac font-semibold"
            >
              Entrar
            </button>
          </div>
        </form>
      ) : (
        <div
          id="nickname-greeting"
          className="w-full flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <SpritePreview
              spriteKey="macCat"
              theme={theme}
              width={28}
              height={28}
              className="w-7 h-7 shrink-0"
            />
            <p className="font-mono-mac text-xs sm:text-sm">
              <span id="greeting-time-prefix">{greetingPrefix}</span>,{' '}
              <strong id="nickname-display" className="underline underline-offset-4">
                {nickname}
              </strong>{' '}
              — qué gusto verte en este jardín digital.
            </p>
          </div>
          <button
            id="btn-edit-nickname"
            type="button"
            onClick={handleEditClick}
            className="mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold"
          >
            Cambiar nickname
          </button>
        </div>
      )}
    </section>
  );
};
