import React from 'react';
import { DENSITY_MAP, SPEED_MAP } from '../data/defaults';
import { MotifFilter } from '../data/sprites';
import { MacTheme } from '../utils/theme';
import { ColorWheel } from './ColorWheel';
import { MacWindow } from './ui/MacWindow';

export interface ControlPanelWidgetProps {
  hue: number;
  saturation: number;
  lightness: number;
  theme: MacTheme;
  onChangeHueSaturation: (hue: number, saturation: number) => void;
  onChangeLightness: (lightness: number) => void;
  onResetMacGray: () => void;
  filter: MotifFilter;
  onChangeFilter: (filter: MotifFilter) => void;
  speedLevel: number;
  onChangeSpeed: (level: number) => void;
  pixelScale: number;
  onChangePixelScale: (scale: number) => void;
  densityLevel: number;
  onChangeDensity: (density: number) => void;
}

const MOTIF_BUTTONS: { filter: MotifFilter; label: string }[] = [
  { filter: 'all', label: 'Todos' },
  { filter: 'parks', label: 'Parques' },
  { filter: 'pets', label: 'Perros/Gatos' },
  { filter: 'birds', label: 'Pájaros' },
];

export const ControlPanelWidget: React.FC<ControlPanelWidgetProps> = ({
  hue,
  saturation,
  lightness,
  theme,
  onChangeHueSaturation,
  onChangeLightness,
  onResetMacGray,
  filter,
  onChangeFilter,
  speedLevel,
  onChangeSpeed,
  pixelScale,
  onChangePixelScale,
  densityLevel,
  onChangeDensity,
}) => {
  const speedLabel = SPEED_MAP[speedLevel]?.label || 'Suave';
  const densityLabel = DENSITY_MAP[densityLevel]?.label || 'Equilibrada';

  return (
    <MacWindow as="aside" size="sm" title="Panel_de_Control">
      <div className="p-4 flex flex-col gap-5 text-xs font-mono-mac">
        {/* Full Color Spectrum Wheel */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase tracking-wider">
              Espectro de color
            </span>
            <button
              id="btn-reset-mac-gray"
              type="button"
              onClick={onResetMacGray}
              className="mac-btn px-2 py-0.5 text-[10px]"
            >
              Gris Mac
            </button>
          </div>
          <div className="flex flex-col items-center gap-2.5">
            <ColorWheel
              hue={hue}
              saturation={saturation}
              lightness={lightness}
              theme={theme}
              onChangeHueSaturation={onChangeHueSaturation}
            />
            <span id="color-hsl-label" className="text-[11px] opacity-80">
              {`HSL(${Math.round(hue)}°, ${Math.round(saturation)}%, ${Math.round(lightness)}%)`}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="lightness-slider" className="font-bold">
                Luminosidad
              </label>
              <span id="lightness-value">{Math.round(lightness)}%</span>
            </div>
            <input
              id="lightness-slider"
              type="range"
              min={16}
              max={88}
              value={lightness}
              onChange={(e) => onChangeLightness(Number(e.target.value))}
              className="w-full accent-current cursor-pointer"
            />
          </div>
        </div>

        {/* Carpet Motif Filter */}
        <div className="border-t-2 pt-3 space-y-2 border-[var(--mac-border)]">
          <span className="font-bold uppercase tracking-wider block">
            Motivos del tapete
          </span>
          <div id="motif-buttons" className="grid grid-cols-2 gap-1.5">
            {MOTIF_BUTTONS.map((btn) => {
              const isActive = filter === btn.filter;
              return (
                <button
                  key={btn.filter}
                  type="button"
                  data-filter={btn.filter}
                  onClick={() => onChangeFilter(btn.filter)}
                  className={`mac-btn py-1.5 text-[11px] text-center ${
                    isActive ? 'mac-chip-active' : ''
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animation & Scale Controls */}
        <div className="border-t-2 pt-3 space-y-3 border-[var(--mac-border)]">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="speed-slider" className="font-bold">
                Velocidad
              </label>
              <span id="speed-value">{speedLabel}</span>
            </div>
            <input
              id="speed-slider"
              type="range"
              min={0}
              max={4}
              value={speedLevel}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="w-full accent-current cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="scale-slider" className="font-bold">
                Escala de píxel
              </label>
              <span id="scale-value">
                {pixelScale}x ({pixelScale * 16}px)
              </span>
            </div>
            <input
              id="scale-slider"
              type="range"
              min={2}
              max={5}
              value={pixelScale}
              onChange={(e) => onChangePixelScale(Number(e.target.value))}
              className="w-full accent-current cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="density-slider" className="font-bold">
                Densidad
              </label>
              <span id="density-value">{densityLabel}</span>
            </div>
            <input
              id="density-slider"
              type="range"
              min={1}
              max={3}
              value={densityLevel}
              onChange={(e) => onChangeDensity(Number(e.target.value))}
              className="w-full accent-current cursor-pointer"
            />
          </div>
        </div>

        <div className="p-3 border rounded-md text-[11px] leading-relaxed border-[var(--mac-border)] bg-[var(--mac-surface-alt)] text-[var(--mac-muted)]">
          <strong>Tip de diseño:</strong> Arrastra sobre la rueda para teñir todo
          el entorno Macintosh y ajusta la luminosidad para pasar de tonos pastel
          a modo oscuro.
        </div>
      </div>
    </MacWindow>
  );
};
