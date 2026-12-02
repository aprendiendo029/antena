/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  BookItem,
  DEFAULT_MOOD,
  GuestbookEntry,
  INITIAL_BOOKS,
  INITIAL_GUESTBOOK_ENTRIES,
  INITIAL_NOTES,
  INITIAL_QUOTES,
  NoteItem,
  QuoteItem,
  SECTION_TITLES,
  SectionKey,
  STORAGE_KEYS,
} from './data/defaults';
import { MainSpriteKey, MotifFilter } from './data/sprites';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import { MacWindow } from './components/ui/MacWindow';
import { MenuBar, MobileNavBar } from './components/MenuBar';
import { WelcomeBar } from './components/WelcomeBar';
import { MacintoshBackground } from './components/MacintoshBackground';
import { HomeSection } from './components/HomeSection';
import { NotesSection } from './components/NotesSection';
import { BooksSection } from './components/BooksSection';
import { QuotesSection } from './components/QuotesSection';
import { GuestbookSection } from './components/GuestbookSection';
import { MacAudioWidget } from './components/MacAudioWidget';
import { ControlPanelWidget } from './components/ControlPanelWidget';
import { SpriteCatalog } from './components/SpriteCatalog';

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const {
    hue,
    saturation,
    lightness,
    theme,
    setHueSaturation,
    setLightness,
    resetToMacGray,
  } = useTheme();

  // Persistent local storage states
  const [nickname, setNickname] = useLocalStorage<string>(
    STORAGE_KEYS.NICKNAME,
    ''
  );
  const [mood, setMood] = useLocalStorage<string>(
    STORAGE_KEYS.MOOD,
    DEFAULT_MOOD
  );
  const [notes, setNotes] = useLocalStorage<NoteItem[]>(
    STORAGE_KEYS.NOTES,
    INITIAL_NOTES
  );
  const [books, setBooks] = useLocalStorage<BookItem[]>(
    STORAGE_KEYS.BOOKS,
    INITIAL_BOOKS
  );
  const [quotes, setQuotes] = useLocalStorage<QuoteItem[]>(
    STORAGE_KEYS.QUOTES,
    INITIAL_QUOTES
  );
  const [guestbook, setGuestbook] = useLocalStorage<GuestbookEntry[]>(
    STORAGE_KEYS.GUESTBOOK,
    INITIAL_GUESTBOOK_ENTRIES
  );

  // Navigation & Background Canvas States
  const [activeSection, setActiveSection] = useState<SectionKey>('home');
  const [filter, setFilter] = useState<MotifFilter>('all');
  const [pixelScale, setPixelScale] = useState<number>(3);
  const [speedLevel, setSpeedLevel] = useState<number>(() =>
    getInitialReducedMotion() ? 0 : 1
  );
  const [densityLevel, setDensityLevel] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(
    () => !getInitialReducedMotion()
  );
  const [seed, setSeed] = useState<number>(1984);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Play / Pause & Speed Handlers
  const handleTogglePlay = useCallback(() => {
    if (speedLevel === 0) {
      setSpeedLevel(1);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [speedLevel]);

  const handleSpeedChange = useCallback((newLevel: number) => {
    setSpeedLevel(newLevel);
    setIsPlaying(newLevel > 0);
  }, []);

  const handleResetMacGray = useCallback(() => {
    resetToMacGray();
    showToast('Restaurado a Gris Mac');
  }, [resetToMacGray, showToast]);

  // Content Section Handlers
  const handleSaveNickname = useCallback(
    (name: string) => {
      setNickname(name);
      showToast(`¡Bienvenido, ${name}!`);
    },
    [setNickname, showToast]
  );

  const handleClearNickname = useCallback(() => {
    setNickname('');
  }, [setNickname]);

  const handleUpdateMood = useCallback(
    (newMood: string) => {
      setMood(newMood);
      showToast('Mood actualizado');
    },
    [setMood, showToast]
  );

  const handleCardFilterSelect = useCallback(
    (selectedFilter: MotifFilter) => {
      setFilter(selectedFilter);
      showToast('Filtro de tapete actualizado');
    },
    [showToast]
  );

  const handleShuffleGrid = useCallback(() => {
    setSeed(Math.floor(Math.random() * 100000));
    showToast('Tapete reordenado');
  }, [showToast]);

  const handleInspectSprites = useCallback(() => {
    const el = document.getElementById('sprite-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleAddNote = useCallback(
    (text: string) => {
      setNotes((prev) => [{ date: 'Ahora', text }, ...prev]);
      showToast('Nota guardada');
    },
    [setNotes, showToast]
  );

  const handleAddBook = useCallback(
    (title: string, author: string) => {
      setBooks((prev) => [
        { title, author, status: 'Leyendo', progress: 10 },
        ...prev,
      ]);
      showToast('Libro añadido a tu biblioteca');
    },
    [setBooks, showToast]
  );

  const handleAdjustBookProgress = useCallback(
    (index: number, delta: number) => {
      setBooks((prev) =>
        prev.map((book, idx) => {
          if (idx !== index) return book;
          const nextProgress = Math.max(0, Math.min(100, book.progress + delta));
          const nextStatus =
            nextProgress >= 100
              ? 'Terminado'
              : nextProgress > 0
                ? 'Leyendo'
                : 'Pendiente';
          return {
            ...book,
            progress: nextProgress,
            status: nextStatus,
          };
        })
      );
    },
    [setBooks]
  );

  const handleAddQuote = useCallback(
    (text: string, author: string) => {
      setQuotes((prev) => [{ text, author }, ...prev]);
      showToast('Quote guardada');
    },
    [setQuotes, showToast]
  );

  const handleAddGuestbookEntry = useCallback(
    (name: string, stamp: MainSpriteKey, msg: string) => {
      setGuestbook((prev) => [
        { name, stamp, date: 'Ahora', msg },
        ...prev,
      ]);
      showToast('¡Firma añadida al Libro de Visitas!');
    },
    [setGuestbook, showToast]
  );

  const handleCatalogSelectCategory = useCallback(
    (category: MotifFilter, label: string) => {
      setFilter(category);
      showToast(`Mostrando categoría: ${label}`);
    },
    [showToast]
  );

  const isMoving = isPlaying && speedLevel > 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Dynamic Macintosh Pixel Carpet Background Canvas */}
      <MacintoshBackground
        theme={theme}
        filter={filter}
        pixelScale={pixelScale}
        speedLevel={speedLevel}
        densityLevel={densityLevel}
        isPlaying={isPlaying}
        seed={seed}
      />

      {/* Top Classic Mac OS Menu Bar */}
      <MenuBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isMoving={isMoving}
        onTogglePlay={handleTogglePlay}
      />

      {/* Main Content Container over the Dynamic Carpet */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6">
        {/* Persistent Welcome Bar with Nickname */}
        <WelcomeBar
          nickname={nickname}
          onSaveNickname={handleSaveNickname}
          onClearNickname={handleClearNickname}
          theme={theme}
        />

        {/* Mobile Subsections Navigation */}
        <MobileNavBar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        {/* Primary Grid: Content Window (left) + Sidebar Panels (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <MacWindow
            as="section"
            size="md"
            title={SECTION_TITLES[activeSection] || 'Home.md'}
            titleId="window-title-label"
            className="lg:col-span-8"
          >
            <HomeSection
              hidden={activeSection !== 'home'}
              books={books}
              mood={mood}
              onUpdateMood={handleUpdateMood}
              onSelectFilter={handleCardFilterSelect}
              onShuffleGrid={handleShuffleGrid}
              onInspectSprites={handleInspectSprites}
              theme={theme}
            />

            <NotesSection
              hidden={activeSection !== 'notas'}
              notes={notes}
              onAddNote={handleAddNote}
            />

            <BooksSection
              hidden={activeSection !== 'libros'}
              books={books}
              onAddBook={handleAddBook}
              onAdjustProgress={handleAdjustBookProgress}
            />

            <QuotesSection
              hidden={activeSection !== 'quotes'}
              quotes={quotes}
              nickname={nickname}
              onAddQuote={handleAddQuote}
              onShowToast={showToast}
            />

            <GuestbookSection
              hidden={activeSection !== 'visitas'}
              entries={guestbook}
              nickname={nickname}
              onAddEntry={handleAddGuestbookEntry}
              theme={theme}
            />
          </MacWindow>

          {/* Right Sidebar Column: Ambient Audio Player + Control Panel */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <MacAudioWidget onShowToast={showToast} />

            <ControlPanelWidget
              hue={hue}
              saturation={saturation}
              lightness={lightness}
              theme={theme}
              onChangeHueSaturation={setHueSaturation}
              onChangeLightness={setLightness}
              onResetMacGray={handleResetMacGray}
              filter={filter}
              onChangeFilter={setFilter}
              speedLevel={speedLevel}
              onChangeSpeed={handleSpeedChange}
              pixelScale={pixelScale}
              onChangePixelScale={setPixelScale}
              densityLevel={densityLevel}
              onChangeDensity={setDensityLevel}
            />
          </div>
        </div>

        {/* Bottom Window: 16x16 Pixel Sprite Catalog */}
        <SpriteCatalog
          theme={theme}
          toastMessage={toastMessage}
          onSelectCategory={handleCatalogSelectCategory}
        />
      </main>
    </div>
  );
}
