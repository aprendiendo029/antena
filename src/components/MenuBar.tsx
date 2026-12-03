import React, { useState, useEffect } from 'react';
import { SECTION_META, SectionKey } from '../data/blogContent';

export interface MenuBarProps {
  activeSection: SectionKey;
  onSelectSection: (section: SectionKey) => void;
  isMoving: boolean;
  onTogglePlay: () => void;
}

const NAV_KEYS: SectionKey[] = [
  'home',
  'apuntes',
  'resenas',
  'videos',
  'podcast',
  'quotes',
  'espacio',
];

function getFormattedClock(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  activeSection,
  onSelectSection,
  isMoving,
  onTogglePlay,
}) => {
  const [clockText, setClockText] = useState<string>(getFormattedClock);

  useEffect(() => {
    setClockText(getFormattedClock());
    const interval = setInterval(() => {
      setClockText(getFormattedClock());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 w-full border-b-2 bg-[var(--mac-surface)] border-[var(--mac-border)]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-11 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          {/* Pixelated Mac startup icon */}
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
            title="Ir a Home — Estudio de personalización"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              className="shrink-0"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="1"
                width="12"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect x="4" y="3" width="8" height="6" fill="currentColor" />
              <rect x="5" y="4" width="6" height="4" fill="var(--mac-surface)" />
              <rect x="5" y="11" width="3" height="1" fill="currentColor" />
              <rect x="10" y="11" width="2" height="1" fill="currentColor" />
            </svg>
            <span className="font-pixel text-xs sm:text-sm tracking-tight truncate">
              ANTENA.OS
            </span>
          </button>

          {/* Primary Desktop Subsection Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1.5 text-xs font-mono-mac font-medium"
            aria-label="Subsecciones"
          >
            {NAV_KEYS.map((key) => {
              const meta = SECTION_META[key];
              const isActive = activeSection === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-section={key}
                  onClick={() => onSelectSection(key)}
                  className={`section-nav cursor-pointer whitespace-nowrap px-2.5 py-1 rounded border transition-colors ${
                    isActive
                      ? 'theme-badge-dark font-bold'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Status Bar Quick Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 font-mono-mac text-xs">
          <button
            id="toggle-play-btn"
            type="button"
            onClick={onTogglePlay}
            className="mac-btn px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5"
            aria-label="Pausar o reanudar fondo"
          >
            <span
              id="play-indicator"
              className={`inline-block w-2 h-2 rounded-full bg-current ${
                isMoving ? 'opacity-100' : 'opacity-30'
              }`}
            />
            <span id="play-label">{isMoving ? 'En movimiento' : 'Pausado'}</span>
          </button>
          <span
            id="mac-clock"
            className="hidden sm:inline-block font-semibold px-2 py-1 border rounded border-[var(--mac-border)]"
          >
            {clockText}
          </span>
        </div>
      </div>
    </header>
  );
};

export const MobileNavBar: React.FC<{
  activeSection: SectionKey;
  onSelectSection: (section: SectionKey) => void;
}> = ({ activeSection, onSelectSection }) => {
  return (
    <nav
      className="lg:hidden mac-window p-2 grid grid-cols-3 sm:grid-cols-7 gap-1.5 font-mono-mac text-[11px]"
      aria-label="Subsecciones móvil"
    >
      {NAV_KEYS.map((key) => {
        const meta = SECTION_META[key];
        const isActive = activeSection === key;
        return (
          <button
            key={key}
            type="button"
            data-section={key}
            onClick={() => onSelectSection(key)}
            className={`section-nav-mobile mac-btn py-2 px-1.5 text-center font-semibold truncate ${
              isActive ? 'mac-chip-active' : ''
            }`}
          >
            {meta.shortLabel}
          </button>
        );
      })}
    </nav>
  );
};
