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

  useEffect(() => {
    applyThemeToRoot(theme);
  }, [theme]);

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
