import React from 'react';
import {
  BLOG_SECTIONS_ORDER,
  SECTION_META,
  SectionKey,
} from '../data/blogContent';
import { DENSITY_MAP, SPEED_MAP, VisualPreferences } from '../data/defaults';
import { MainSpriteKey, MotifFilter, SPRITES } from '../data/sprites';
import { MacTheme } from '../utils/theme';
import { ColorWheel } from '../components/ColorWheel';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface HomeStudioSectionProps {
  hidden?: boolean;
  prefs: VisualPreferences;
  theme: MacTheme;
  onChangeHueSaturation: (hue: number, saturation: number) => void;
  onChangeLightness: (lightness: number) => void;
  onResetMacGray: () => void;
  onChangeFilter: (filter: MotifFilter, label?: string) => void;
  onChangeSpeed: (level: number) => void;
  onChangePixelScale: (scale: number) => void;
  onChangeDensity: (density: number) => void;
  onShuffleGrid: () => void;
  onNavigateSection: (section: SectionKey) => void;
}

const MOTIF_BUTTONS: { filter: MotifFilter; label: string }[] = [
  { filter: 'all', label: 'Todos los íconos' },
  { filter: 'parks', label: 'Parques y bancas' },
  { filter: 'pets', label: 'Perros y gatos' },
  { filter: 'birds', label: 'Pájaros' },
  { filter: 'ai', label: 'Chip Mac / IA' },
];

const COLOR_PRESETS: { label: string; h: number; s: number; l: number }[] = [
  { label: 'Gris Mac 1984', h: 60, s: 8, l: 84 },
  { label: 'Verde Salvia', h: 135, s: 28, l: 82 },
  { label: 'Ámbar Papel', h: 38, s: 44, l: 85 },
  { label: 'Azul Cobalto', h: 215, s: 42, l: 83 },
  { label: 'Fósforo Oscuro', h: 145, s: 38, l: 22 },
  { label: 'Noche Tinta', h: 230, s: 25, l: 20 },
];

export const HomeStudioSection: React.FC<HomeStudioSectionProps> = ({
  hidden = false,
  prefs,
  theme,
  onChangeHueSaturation,
  onChangeLightness,
  onResetMacGray,
  onChangeFilter,
  onChangeSpeed,
  onChangePixelScale,
  onChangeDensity,
  onShuffleGrid,
  onNavigateSection,
}) => {
  const spriteEntries = Object.entries(SPRITES) as [
    MainSpriteKey,
    (typeof SPRITES)[MainSpriteKey],
  ][];
  const speedLabel = SPEED_MAP[prefs.speedLevel]?.label || 'Suave';
  const densityLabel = DENSITY_MAP[prefs.densityLevel]?.label || 'Equilibrada';

  const applyColorPreset = (preset: { h: number; s: number; l: number }) => {
    onChangeHueSaturation(preset.h, preset.s);
    onChangeLightness(preset.l);
  };

  return (
    <div
      id="section-home"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-7`}
    >
      {/* Prominent Studio Header with exact Primary User Instruction */}
      <div className="space-y-3 border-b-2 pb-5 border-[var(--mac-border)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-mac text-[11px] uppercase tracking-wider px-2.5 py-1 border-2 rounded-md font-bold border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              Estudio de Personalización Macintosh 1-Bit
            </span>
            <span className="font-mono-mac text-[11px] px-2 py-0.5 border rounded border-[var(--mac-border)]">
              Guardado automático en tu navegador
            </span>
          </div>
          <span className="font-mono-mac text-[11px] opacity-75">
            System 7 • 16×16 px
          </span>
        </div>

        <h1 className="font-pixel text-xl sm:text-3xl leading-snug tracking-tight">
          Hola, aquí puedes customizar tus colores y tu panel de fondo
        </h1>
        <p className="text-xs sm:text-sm leading-relaxed max-w-3xl text-[var(--mac-muted)]">
          Personaliza la tinta, la luminosidad y los motivos pixelados de tu escritorio antes de recorrer el blog. Tu configuración visual queda guardada automáticamente mientras lees apuntes, reseñas, videos, frases o anotas en tu espacio temporal.
        </p>
      </div>

      {/* Main Two-Column Customization Studio: 1) Colors & Lightness  2) Tapete de fondo & Pixel Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Column 1: Color Wheel & Lightness Studio */}
        <div className="lg:col-span-5 border-2 rounded-md flex flex-col justify-between border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <div className="px-3.5 py-2 border-b-2 flex items-center justify-between font-mono-mac text-xs font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
            <span>01. Paleta de Colores y Tinta</span>
            <button
              id="btn-reset-mac-gray"
              type="button"
              onClick={onResetMacGray}
              className="mac-btn px-2 py-0.5 text-[10px]"
            >
              Restaurar Gris Mac
            </button>
          </div>

          <div className="p-4 sm:p-5 flex flex-col gap-4 font-mono-mac text-xs flex-1 justify-between">
            <div className="flex flex-col items-center gap-2.5">
              <ColorWheel
                hue={prefs.hue}
                saturation={prefs.saturation}
                lightness={prefs.lightness}
                theme={theme}
                onChangeHueSaturation={onChangeHueSaturation}
              />
              <span id="color-hsl-label" className="text-[11px] font-semibold">
                {`HSL(${Math.round(prefs.hue)}°, ${Math.round(prefs.saturation)}%, ${Math.round(prefs.lightness)}%)`}
              </span>
            </div>

            {/* Lightness Slider */}
            <div className="space-y-1.5 p-3 border rounded-md border-[var(--mac-border)] bg-[var(--mac-surface)]">
              <div className="flex items-center justify-between">
                <label htmlFor="lightness-slider" className="font-bold">
                  Luminosidad (Pastel ↔ Modo Oscuro)
                </label>
                <span id="lightness-value" className="font-bold">
                  {Math.round(prefs.lightness)}%
                </span>
              </div>
              <input
                id="lightness-slider"
                type="range"
                min={16}
                max={88}
                value={prefs.lightness}
                onChange={(e) => onChangeLightness(Number(e.target.value))}
                className="w-full accent-current cursor-pointer"
              />
              <div className="flex justify-between text-[10px] opacity-75">
                <span>Oscuro (&lt;50%)</span>
                <span>Claro / Pastel (≥50%)</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider block">
                Paletas rápidas sugeridas:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyColorPreset(preset)}
                    className="mac-btn px-2 py-1.5 text-[10px] font-semibold text-center truncate"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Tapete de fondo (Sprite Gallery + Pattern Controls) */}
        <div className="lg:col-span-7 border-2 rounded-md flex flex-col justify-between border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <div className="px-3.5 py-2 border-b-2 flex items-center justify-between font-mono-mac text-xs font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
            <span>02. Tapete de fondo — Galería 16×16 px</span>
            <button
              id="btn-shuffle-grid"
              type="button"
              onClick={onShuffleGrid}
              className="mac-btn px-2.5 py-0.5 text-[10px]"
            >
              Reordenar tapete
            </button>
          </div>

          <div className="p-4 sm:p-5 flex flex-col gap-4 font-mono-mac text-xs flex-1 justify-between">
            {/* Category Motif Filter Chips */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-[11px]">
                  Categoría de motivos del tapete:
                </span>
              </div>
              <div id="motif-buttons" className="flex flex-wrap gap-1.5">
                {MOTIF_BUTTONS.map((btn) => {
                  const isActive = prefs.filter === btn.filter;
                  return (
                    <button
                      key={btn.filter}
                      type="button"
                      data-filter={btn.filter}
                      onClick={() => onChangeFilter(btn.filter, btn.label)}
                      className={`mac-btn px-2.5 py-1.5 text-[11px] font-semibold ${
                        isActive ? 'mac-chip-active' : ''
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 16x16 Pixel Sprite Gallery */}
            <div className="space-y-2">
              <span className="font-bold uppercase tracking-wider text-[11px] block">
                Galería de íconos pixel-art (clic para activar su motivo):
              </span>
              <div
                id="catalog-grid"
                className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2"
              >
                {spriteEntries.map(([key, sprite]) => {
                  const isCategorySelected = prefs.filter === sprite.category;
                  return (
                    <button
                      key={key}
                      type="button"
                      title={`Filtrar tapete por ${sprite.label}`}
                      onClick={() => onChangeFilter(sprite.category, sprite.label)}
                      className={`mac-btn p-2 flex flex-col items-center gap-1.5 text-center ${
                        isCategorySelected ? 'mac-chip-active' : ''
                      }`}
                    >
                      <SpritePreview
                        spriteKey={key}
                        theme={theme}
                        width={40}
                        height={40}
                        className="w-10 h-10"
                      />
                      <span className="text-[10px] font-semibold leading-tight">
                        {sprite.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speed, Pixel Scale, and Density Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 border rounded-md border-[var(--mac-border)] bg-[var(--mac-surface)]">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="speed-slider" className="font-bold text-[11px]">
                    Velocidad
                  </label>
                  <span id="speed-value" className="text-[11px]">
                    {speedLabel}
                  </span>
                </div>
                <input
                  id="speed-slider"
                  type="range"
                  min={0}
                  max={4}
                  value={prefs.speedLevel}
                  onChange={(e) => onChangeSpeed(Number(e.target.value))}
                  className="w-full accent-current cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="scale-slider" className="font-bold text-[11px]">
                    Escala de píxel
                  </label>
                  <span id="scale-value" className="text-[11px]">
                    {prefs.pixelScale}x ({prefs.pixelScale * 16}px)
                  </span>
                </div>
                <input
                  id="scale-slider"
                  type="range"
                  min={2}
                  max={5}
                  value={prefs.pixelScale}
                  onChange={(e) => onChangePixelScale(Number(e.target.value))}
                  className="w-full accent-current cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="density-slider" className="font-bold text-[11px]">
                    Densidad
                  </label>
                  <span id="density-value" className="text-[11px]">
                    {densityLabel}
                  </span>
                </div>
                <input
                  id="density-slider"
                  type="range"
                  min={1}
                  max={3}
                  value={prefs.densityLevel}
                  onChange={(e) => onChangeDensity(Number(e.target.value))}
                  className="w-full accent-current cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transition to the Blog CTA & 5 Launcher Cards */}
      <div className="border-2 rounded-md p-5 sm:p-6 space-y-5 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 pb-4 border-[var(--mac-border)]">
          <div className="space-y-1">
            <span className="font-mono-mac text-[11px] uppercase font-bold opacity-75">
              ¿Terminaste de ajustar tu entorno?
            </span>
            <h2 className="font-pixel text-lg sm:text-xl">
              Explora las 5 secciones del blog con tu tema personalizado
            </h2>
          </div>
          <button
            id="btn-explore-blog"
            type="button"
            onClick={() => onNavigateSection('apuntes')}
            className="mac-btn-primary px-5 py-3 text-xs sm:text-sm font-mono-mac font-bold shrink-0"
          >
            Listo, explorar el blog →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {BLOG_SECTIONS_ORDER.map((secKey, index) => {
            const meta = SECTION_META[secKey];
            return (
              <button
                key={secKey}
                type="button"
                data-launch-section={secKey}
                onClick={() => onNavigateSection(secKey)}
                className="mac-btn p-3.5 flex flex-col justify-between gap-3 text-left"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-mac text-[10px] font-bold px-1.5 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
                      0{index + 1}
                    </span>
                    <SpritePreview
                      spriteKey={meta.sprite}
                      theme={theme}
                      width={28}
                      height={28}
                      className="w-7 h-7"
                    />
                  </div>
                  <h3 className="font-pixel text-xs leading-snug">
                    {meta.label}
                  </h3>
                  <p className="text-[11px] leading-relaxed line-clamp-3 text-[var(--mac-muted)]">
                    {meta.subtitle}
                  </p>
                </div>
                <span className="font-mono-mac text-[10px] font-bold underline underline-offset-4 pt-1">
                  Abrir sección →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
