import { useMemo, useEffect, useCallback } from 'react';
import {
  DEFAULT_HSL,
  DEFAULT_VISUAL_PREFERENCES,
  STORAGE_KEYS,
  VisualPreferences,
} from '../data/defaults';
import { MotifFilter } from '../data/sprites';
import { buildThemeFromHSL, applyThemeToRoot, MacTheme } from '../utils/theme';
import { useLocalStorage } from './useLocalStorage';

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface UseThemeAndCarpetReturn {
  prefs: VisualPreferences;
  theme: MacTheme;
  setHueSaturation: (h: number, s: number) => void;
  setLightness: (l: number) => void;
  resetToMacGray: () => void;
  setFilter: (filter: MotifFilter) => void;
  setPixelScale: (scale: number) => void;
  setSpeedLevel: (speed: number) => void;
  setDensityLevel: (density: number) => void;
  togglePlay: () => void;
  shuffleSeed: () => void;
}

export interface FredMonochromeRamp {
  surface: string;
  surfaceSubtle: string;
  padIdle: string;
  padDither: string;
  padHover: string;
  padSpin: string;
  padWinner: string;
  border: string;
  inkDark: string;
  inkMuted: string;
  inkLight: string;
  btnPrimaryHover: string;
  btnDisabled: string;
}

export function buildFredMonochromeRamp(
  rawHue: number,
  rawSaturation: number
): FredMonochromeRamp {
  const h = Math.round(((rawHue % 360) + 360) % 360);
  // Preserve 0% pure monochrome grayscale when user picks white/gray/black (very low saturation)
  const isPureMonochrome = rawSaturation <= 6;
  const sBase = isPureMonochrome
    ? 0
    : Math.max(12, Math.min(82, Math.round(rawSaturation)));

  const sSurface = isPureMonochrome ? 0 : Math.max(10, Math.round(sBase * 0.45));
  const sIdle = isPureMonochrome ? 0 : Math.max(12, Math.round(sBase * 0.52));
  const sHover = isPureMonochrome ? 0 : Math.max(16, Math.round(sBase * 0.62));
  const sSpin = isPureMonochrome ? 0 : Math.max(24, Math.round(sBase * 0.78));
  const sWinner = isPureMonochrome ? 0 : Math.max(26, Math.round(sBase * 0.85));
  const sInk = isPureMonochrome ? 0 : Math.max(16, Math.round(sBase * 0.65));

  return {
    surface: `hsl(${h}, ${sSurface}%, 94%)`,
    surfaceSubtle: `hsl(${h}, ${sSurface}%, 88%)`,
    padIdle: `hsl(${h}, ${sIdle}%, 91%)`,
    padDither: `hsl(${h}, ${sHover}%, 72%)`,
    padHover: `hsl(${h}, ${sHover}%, 81%)`,
    padSpin: `hsl(${h}, ${sSpin}%, 42%)`,
    padWinner: `hsl(${h}, ${sWinner}%, 21%)`,
    border: `hsl(${h}, ${sInk}%, 15%)`,
    inkDark: `hsl(${h}, ${sInk}%, 14%)`,
    inkMuted: `hsl(${h}, ${sHover}%, 34%)`,
    inkLight: `hsl(${h}, ${sSurface}%, 96%)`,
    btnPrimaryHover: `hsl(${h}, ${sWinner}%, 16%)`,
    btnDisabled: `hsl(${h}, ${sHover}%, 76%)`,
  };
}

function applyFredRampToRoot(ramp: FredMonochromeRamp): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--fred-surface', ramp.surface);
  root.style.setProperty('--fred-surface-subtle', ramp.surfaceSubtle);
  root.style.setProperty('--fred-pad-idle', ramp.padIdle);
  root.style.setProperty('--fred-pad-dither', ramp.padDither);
  root.style.setProperty('--fred-pad-hover', ramp.padHover);
  root.style.setProperty('--fred-pad-spin', ramp.padSpin);
  root.style.setProperty('--fred-pad-winner', ramp.padWinner);
  root.style.setProperty('--fred-border', ramp.border);
  root.style.setProperty('--fred-ink-dark', ramp.inkDark);
  root.style.setProperty('--fred-ink-muted', ramp.inkMuted);
  root.style.setProperty('--fred-ink-light', ramp.inkLight);
  root.style.setProperty('--fred-btn-primary-hover', ramp.btnPrimaryHover);
  root.style.setProperty('--fred-btn-disabled', ramp.btnDisabled);

  // Unified global monochromatic dark badge, label & button tokens across all 7 sections
  root.style.setProperty('--theme-ink-deep', ramp.inkDark);
  root.style.setProperty('--theme-badge-bg', ramp.padWinner);
  root.style.setProperty('--theme-badge-text', ramp.inkLight);
  root.style.setProperty('--theme-border-deep', ramp.border);
  root.style.setProperty('--theme-surface-light', ramp.surface);
  root.style.setProperty('--theme-accent-mid', ramp.padSpin);
}

export function useTheme(): UseThemeAndCarpetReturn {
  const reducedMotion = getInitialReducedMotion();
  const [prefs, setPrefs] = useLocalStorage<VisualPreferences>(
    STORAGE_KEYS.VISUAL_PREFS,
    {
      ...DEFAULT_VISUAL_PREFERENCES,
      speedLevel: reducedMotion ? 0 : DEFAULT_VISUAL_PREFERENCES.speedLevel,
      isPlaying: !reducedMotion,
    }
  );

  const theme = useMemo(
    () => buildThemeFromHSL(prefs.hue, prefs.saturation, prefs.lightness),
    [prefs.hue, prefs.saturation, prefs.lightness]
  );

  const fredRamp = useMemo(
    () => buildFredMonochromeRamp(prefs.hue, prefs.saturation),
    [prefs.hue, prefs.saturation]
  );

  useEffect(() => {
    applyThemeToRoot(theme);
    applyFredRampToRoot(fredRamp);
  }, [theme, fredRamp]);

  const setHueSaturation = useCallback(
    (hue: number, saturation: number) => {
      setPrefs((prev) => ({ ...prev, hue, saturation }));
    },
    [setPrefs]
  );

  const setLightness = useCallback(
    (lightness: number) => {
      setPrefs((prev) => ({ ...prev, lightness }));
    },
    [setPrefs]
  );

  const resetToMacGray = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      hue: DEFAULT_HSL.hue,
      saturation: DEFAULT_HSL.saturation,
      lightness: DEFAULT_HSL.lightness,
    }));
  }, [setPrefs]);

  const setFilter = useCallback(
    (filter: MotifFilter) => {
      setPrefs((prev) => ({ ...prev, filter }));
    },
    [setPrefs]
  );

  const setPixelScale = useCallback(
    (pixelScale: number) => {
      setPrefs((prev) => ({ ...prev, pixelScale }));
    },
    [setPrefs]
  );

  const setSpeedLevel = useCallback(
    (speedLevel: number) => {
      setPrefs((prev) => ({
        ...prev,
        speedLevel,
        isPlaying: speedLevel > 0,
      }));
    },
    [setPrefs]
  );

  const setDensityLevel = useCallback(
    (densityLevel: number) => {
      setPrefs((prev) => ({ ...prev, densityLevel }));
    },
    [setPrefs]
  );

  const togglePlay = useCallback(() => {
    setPrefs((prev) => {
      if (prev.speedLevel === 0) {
        return { ...prev, speedLevel: 1, isPlaying: true };
      }
      return { ...prev, isPlaying: !prev.isPlaying };
    });
  }, [setPrefs]);

  const shuffleSeed = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      seed: Math.floor(Math.random() * 100000),
    }));
  }, [setPrefs]);

  return {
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
  };
}
