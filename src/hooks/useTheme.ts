import { useState, useMemo, useEffect, useCallback } from 'react';
import { DEFAULT_HSL } from '../data/defaults';
import { buildThemeFromHSL, applyThemeToRoot, MacTheme } from '../utils/theme';

export interface UseThemeReturn {
  hue: number;
  saturation: number;
  lightness: number;
  theme: MacTheme;
  setHueSaturation: (h: number, s: number) => void;
  setLightness: (l: number) => void;
  resetToMacGray: () => void;
}

export function useTheme(): UseThemeReturn {
  const [hue, setHue] = useState<number>(DEFAULT_HSL.hue);
  const [saturation, setSaturation] = useState<number>(DEFAULT_HSL.saturation);
  const [lightness, setLightnessState] = useState<number>(DEFAULT_HSL.lightness);

  const theme = useMemo(
    () => buildThemeFromHSL(hue, saturation, lightness),
    [hue, saturation, lightness]
  );

  useEffect(() => {
    applyThemeToRoot(theme);
  }, [theme]);

  const setHueSaturation = useCallback((h: number, s: number) => {
    setHue(h);
    setSaturation(s);
  }, []);

  const setLightness = useCallback((l: number) => {
    setLightnessState(l);
  }, []);

  const resetToMacGray = useCallback(() => {
    setHue(DEFAULT_HSL.hue);
    setSaturation(DEFAULT_HSL.saturation);
    setLightnessState(DEFAULT_HSL.lightness);
  }, []);

  return {
    hue,
    saturation,
    lightness,
    theme,
    setHueSaturation,
    setLightness,
    resetToMacGray,
  };
}
