/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SECTION_META, SectionKey } from './data/blogContent';
import { STORAGE_KEYS } from './data/defaults';
import { MotifFilter } from './data/sprites';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import { MacWindow } from './components/ui/MacWindow';
import { MenuBar, MobileNavBar } from './components/MenuBar';
import { WelcomeBar } from './components/WelcomeBar';
import { MacintoshBackground } from './components/MacintoshBackground';
import { HomeStudioSection } from './sections/HomeStudioSection';
import { ApuntesSection } from './sections/ApuntesSection';
import { ResenasSection } from './sections/ResenasSection';
import { VideosSection } from './sections/VideosSection';
import { PodcastSection } from './sections/PodcastSection';
import { QuotesEditorialSection } from './sections/QuotesEditorialSection';
import { EspacioTemporalSection } from './sections/EspacioTemporalSection';

export default function App() {
  const {
    prefs,
    theme,
    setHueSaturation,
    setLightness,
    resetToMacGray,
    setFilter,
    setPixelScale,
    setSpeedLevel,
    setDensityLevel,
    togglePlay,
    shuffleSeed,
  } = useTheme();

  // Persistent visitor nickname
  const [nickname, setNickname] = useLocalStorage<string>(
    STORAGE_KEYS.NICKNAME,
    ''
  );

  // Active section navigation state
  const [activeSection, setActiveSection] = useState<SectionKey>('home');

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
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleNavigateSection = useCallback((section: SectionKey) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleResetMacGray = useCallback(() => {
    resetToMacGray();
    showToast('Paleta restaurada a Gris Mac');
  }, [resetToMacGray, showToast]);

  const handleSaveNickname = useCallback(
    (name: string) => {
      setNickname(name);
      showToast(`¡Hola, ${name}! Tu nombre quedó guardado.`);
    },
    [setNickname, showToast]
  );

  const handleClearNickname = useCallback(() => {
    setNickname('');
  }, [setNickname]);

  const handleSelectFilter = useCallback(
    (selectedFilter: MotifFilter, label?: string) => {
      setFilter(selectedFilter);
      showToast(
        label
          ? `Motivo del tapete: ${label}`
          : 'Motivo del tapete actualizado'
      );
    },
    [setFilter, showToast]
  );

  const handleShuffleGrid = useCallback(() => {
    shuffleSeed();
    showToast('Tapete de fondo reordenado');
  }, [shuffleSeed, showToast]);

  const isMoving = prefs.isPlaying && prefs.speedLevel > 0;
  const activeMeta = SECTION_META[activeSection] || SECTION_META.home;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Dynamic Macintosh Pixel Carpet Background Canvas */}
      <MacintoshBackground
        theme={theme}
        filter={prefs.filter}
        pixelScale={prefs.pixelScale}
        speedLevel={prefs.speedLevel}
        densityLevel={prefs.densityLevel}
        isPlaying={prefs.isPlaying}
        seed={prefs.seed}
      />

      {/* Top Classic Mac OS Menu Bar */}
      <MenuBar
        activeSection={activeSection}
        onSelectSection={handleNavigateSection}
        isMoving={isMoving}
        onTogglePlay={togglePlay}
      />

      {/* Main Content Container over the Dynamic Carpet */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9 flex flex-col gap-5">
        {/* Persistent Welcome Bar with Nickname */}
        <WelcomeBar
          nickname={nickname}
          onSaveNickname={handleSaveNickname}
          onClearNickname={handleClearNickname}
          theme={theme}
        />

        {/* Mobile / Tablet Subsections Navigation */}
        <MobileNavBar
          activeSection={activeSection}
          onSelectSection={handleNavigateSection}
        />

        {/* Quick Status / Return-to-Studio Strip when browsing Blog Sections */}
        {activeSection !== 'home' && (
          <div className="mac-window px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 border rounded font-bold text-[10px] uppercase theme-badge-dark">
                Sección activa
              </span>
              <strong>{activeMeta.label}</strong>
              <span className="hidden sm:inline opacity-75">
                — {activeMeta.subtitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleNavigateSection('home')}
              className="mac-btn px-2.5 py-1 text-[11px] font-semibold"
            >
              ⚙ Customizar colores y fondo (Home)
            </button>
          </div>
        )}

        {/* Primary Classic Macintosh Application Window */}
        <MacWindow
          as="section"
          size="md"
          title={activeMeta.windowTitle}
          titleId="window-title-label"
          className="w-full"
        >
          <HomeStudioSection
            hidden={activeSection !== 'home'}
            prefs={prefs}
            theme={theme}
            onChangeHueSaturation={setHueSaturation}
            onChangeLightness={setLightness}
            onResetMacGray={handleResetMacGray}
            onChangeFilter={handleSelectFilter}
            onChangeSpeed={setSpeedLevel}
            onChangePixelScale={setPixelScale}
            onChangeDensity={setDensityLevel}
            onShuffleGrid={handleShuffleGrid}
            onNavigateSection={handleNavigateSection}
          />

          <ApuntesSection
            hidden={activeSection !== 'apuntes'}
            theme={theme}
          />

          <ResenasSection
            hidden={activeSection !== 'resenas'}
            theme={theme}
          />

          <VideosSection
            hidden={activeSection !== 'videos'}
            theme={theme}
          />

          <PodcastSection
            hidden={activeSection !== 'podcast'}
            theme={theme}
          />

          <QuotesEditorialSection
            hidden={activeSection !== 'quotes'}
            onShowToast={showToast}
          />

          <EspacioTemporalSection
            hidden={activeSection !== 'espacio'}
            nickname={nickname}
            theme={theme}
            onShowToast={showToast}
          />
        </MacWindow>

        {/* Retro Footer Status Bar with Live Toast Indicator */}
        <footer className="mac-window px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono-mac text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-[11px]">ANTENA.OS</span>
            <span className="opacity-75">
              • Paleta activa:{' '}
              {`HSL(${Math.round(prefs.hue)}°, ${Math.round(prefs.saturation)}%, ${Math.round(prefs.lightness)}%)`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              id="status-toast"
              className={`font-mono-mac text-xs font-semibold px-2.5 py-0.5 rounded border transition-opacity duration-200 border-[var(--mac-border)] bg-[var(--mac-surface-alt)] ${
                toastMessage ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {toastMessage || 'Listo'}
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
