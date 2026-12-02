export interface MacTheme {
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  border: string;
  shadow: string;
  tileLight: string;
  tileMid: string;
  tileDark: string;
  gridLine: string;
}

/**
 * Dynamic palette generator from any (H, S, L) point in the spectrum.
 * Automatically switches between light/pastel mode (light >= 50) and dark mode (light < 50).
 */
export function buildThemeFromHSL(h: number, s: number, l: number): MacTheme {
  const hue = Math.round(h);
  const sat = Math.round(s);
  const light = Math.round(l);
  const isLight = light >= 50;

  if (isLight) {
    return {
      bg: `hsl(${hue}, ${Math.round(sat * 0.58)}%, ${light}%)`,
      surface: `hsl(${hue}, ${Math.round(sat * 0.25)}%, ${Math.min(97, light + 13)}%)`,
      surfaceAlt: `hsl(${hue}, ${Math.round(sat * 0.35)}%, ${Math.min(92, light + 6)}%)`,
      ink: `hsl(${hue}, ${Math.round(sat * 0.38)}%, 11%)`,
      muted: `hsl(${hue}, ${Math.round(sat * 0.25)}%, 34%)`,
      border: `hsl(${hue}, ${Math.round(sat * 0.38)}%, 13%)`,
      shadow: `hsl(${hue}, ${Math.round(sat * 0.38)}%, 13%)`,
      tileLight: `hsl(${hue}, ${Math.round(sat * 0.45)}%, ${Math.max(18, light - 9)}%)`,
      tileMid: `hsl(${hue}, ${Math.round(sat * 0.45)}%, ${Math.max(14, light - 25)}%)`,
      tileDark: `hsl(${hue}, ${Math.round(sat * 0.45)}%, ${Math.max(9, light - 48)}%)`,
      gridLine: `hsl(${hue}, ${Math.round(sat * 0.4)}%, ${Math.max(15, light - 4)}%)`,
    };
  }

  return {
    bg: `hsl(${hue}, ${Math.round(sat * 0.48)}%, ${light}%)`,
    surface: `hsl(${hue}, ${Math.round(sat * 0.35)}%, ${Math.min(36, light + 8)}%)`,
    surfaceAlt: `hsl(${hue}, ${Math.round(sat * 0.35)}%, ${Math.min(44, light + 14)}%)`,
    ink: `hsl(${hue}, ${Math.round(sat * 0.16)}%, 93%)`,
    muted: `hsl(${hue}, ${Math.round(sat * 0.2)}%, 72%)`,
    border: `hsl(${hue}, ${Math.round(sat * 0.2)}%, 84%)`,
    shadow: `hsl(${hue}, ${Math.round(sat * 0.4)}%, 6%)`,
    tileLight: `hsl(${hue}, ${Math.round(sat * 0.4)}%, ${Math.min(80, light + 8)}%)`,
    tileMid: `hsl(${hue}, ${Math.round(sat * 0.42)}%, ${Math.min(86, light + 22)}%)`,
    tileDark: `hsl(${hue}, ${Math.round(sat * 0.35)}%, ${Math.min(93, light + 42)}%)`,
    gridLine: `hsl(${hue}, ${Math.round(sat * 0.4)}%, ${Math.min(76, light + 4)}%)`,
  };
}

/**
 * Syncs MacTheme CSS custom properties to the document root (:root).
 */
export function applyThemeToRoot(theme: MacTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--mac-bg', theme.bg);
  root.style.setProperty('--mac-surface', theme.surface);
  root.style.setProperty('--mac-surface-alt', theme.surfaceAlt);
  root.style.setProperty('--mac-ink', theme.ink);
  root.style.setProperty('--mac-muted', theme.muted);
  root.style.setProperty('--mac-border', theme.border);
  root.style.setProperty('--mac-shadow', theme.shadow);
}
