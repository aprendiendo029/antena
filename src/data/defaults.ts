import { MotifFilter } from './sprites';

export interface SpeedPreset {
  pxPerSec: number;
  label: string;
}

export interface DensityPreset {
  iconRatio: number;
  label: string;
}

export interface VisualPreferences {
  hue: number;
  saturation: number;
  lightness: number;
  filter: MotifFilter;
  pixelScale: number;
  speedLevel: number;
  densityLevel: number;
  isPlaying: boolean;
  seed: number;
}

export const DEFAULT_HSL = {
  hue: 60,
  saturation: 8,
  lightness: 84,
};

export const DEFAULT_VISUAL_PREFERENCES: VisualPreferences = {
  hue: DEFAULT_HSL.hue,
  saturation: DEFAULT_HSL.saturation,
  lightness: DEFAULT_HSL.lightness,
  filter: 'all',
  pixelScale: 3,
  speedLevel: 1,
  densityLevel: 2,
  isPlaying: true,
  seed: 1984,
};

export const SPEED_MAP: SpeedPreset[] = [
  { pxPerSec: 0, label: 'Pausado' },
  { pxPerSec: 9, label: 'Suave' },
  { pxPerSec: 18, label: 'Lento' },
  { pxPerSec: 32, label: 'Medio' },
  { pxPerSec: 52, label: 'Dinámico' },
];

export const DENSITY_MAP: Record<number, DensityPreset> = {
  1: { iconRatio: 0.25, label: 'Minimalista' },
  2: { iconRatio: 0.45, label: 'Equilibrada' },
  3: { iconRatio: 0.72, label: 'Completa' },
};

export const STORAGE_KEYS = {
  NICKNAME: 'antena_blog_nickname',
  VISUAL_PREFS: 'antena_blog_visual_prefs',
  SCRATCHPAD: 'antena_blog_scratchpad_items',
} as const;
