import React, { useEffect, useRef, useCallback } from 'react';
import {
  DITHER_PATTERNS,
  getActiveSpriteKeys,
  MainSpriteKey,
  MotifFilter,
  SPRITES,
} from '../data/sprites';
import { DENSITY_MAP, SPEED_MAP } from '../data/defaults';
import { drawDitherTile, drawSprite, hashCell } from '../utils/canvas';
import { MacTheme } from '../utils/theme';

export interface MacintoshBackgroundProps {
  theme: MacTheme;
  filter: MotifFilter;
  pixelScale: number;
  speedLevel: number;
  densityLevel: number;
  isPlaying: boolean;
  seed: number;
}

interface TileCache {
  key: string;
  sprites: Record<MainSpriteKey, HTMLCanvasElement>;
  dithers: HTMLCanvasElement[];
}

function buildOffscreenTileCache(theme: MacTheme, px: number): TileCache {
  const tileSize = 16 * px;
  const spriteColors = {
    light: theme.tileLight,
    mid: theme.tileMid,
    dark: theme.tileDark,
  };

  const createTileCanvas = (): [HTMLCanvasElement, CanvasRenderingContext2D | null] => {
    const c = document.createElement('canvas');
    c.width = tileSize;
    c.height = tileSize;
    const cCtx = c.getContext('2d', { alpha: false });
    if (cCtx) {
      cCtx.imageSmoothingEnabled = false;
      cCtx.fillStyle = theme.bg;
      cCtx.fillRect(0, 0, tileSize, tileSize);
      cCtx.strokeStyle = theme.gridLine;
      cCtx.lineWidth = 1;
      cCtx.strokeRect(0.5, 0.5, tileSize, tileSize);
    }
    return [c, cCtx];
  };

  const sprites = {} as Record<MainSpriteKey, HTMLCanvasElement>;
  (Object.keys(SPRITES) as MainSpriteKey[]).forEach((k) => {
    const [c, cCtx] = createTileCanvas();
    if (cCtx) {
      drawSprite(cCtx, SPRITES[k].rows, 0, 0, px, spriteColors);
    }
    sprites[k] = c;
  });

  const dithers = DITHER_PATTERNS.map((patternFn) => {
    const [c, cCtx] = createTileCanvas();
    if (cCtx) {
      drawDitherTile(cCtx, patternFn, 0, 0, px, theme.tileLight);
    }
    return c;
  });

  return {
    key: `${theme.bg}-${theme.tileLight}-${theme.tileMid}-${theme.tileDark}-${theme.gridLine}-${px}`,
    sprites,
    dithers,
  };
}

export const MacintoshBackground: React.FC<MacintoshBackgroundProps> = ({
  theme,
  filter,
  pixelScale,
  speedLevel,
  densityLevel,
  isPlaying,
  seed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastTimestampRef = useRef<number>(0);
  const tileCacheRef = useRef<TileCache | null>(null);

  const configRef = useRef({
    theme,
    filter,
    pixelScale,
    speedLevel,
    densityLevel,
    isPlaying,
    seed,
  });

  configRef.current = {
    theme,
    filter,
    pixelScale,
    speedLevel,
    densityLevel,
    isPlaying,
    seed,
  };

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const {
      theme: curTheme,
      filter: curFilter,
      pixelScale: px,
      densityLevel: curDensityLevel,
      seed: curSeed,
    } = configRef.current;
    const tileSize = 16 * px;

    const expectedCacheKey = `${curTheme.bg}-${curTheme.tileLight}-${curTheme.tileMid}-${curTheme.tileDark}-${curTheme.gridLine}-${px}`;
    if (!tileCacheRef.current || tileCacheRef.current.key !== expectedCacheKey) {
      tileCacheRef.current = buildOffscreenTileCache(curTheme, px);
    }
    const cache = tileCacheRef.current;

    const activeKeys = getActiveSpriteKeys(curFilter);
    const density = DENSITY_MAP[curDensityLevel] || DENSITY_MAP[2];

    const offsetX = offsetRef.current.x;
    const offsetY = offsetRef.current.y;

    const startCol = Math.floor(offsetX / tileSize) - 1;
    const endCol = Math.ceil((offsetX + w) / tileSize) + 1;
    const startRow = Math.floor(offsetY / tileSize) - 1;
    const endRow = Math.ceil((offsetY + h) / tileSize) + 1;

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const drawX = Math.floor(col * tileSize - offsetX);
        const drawY = Math.floor(row * tileSize - offsetY);

        const rnd = hashCell(col, row, curSeed);
        if (rnd < density.iconRatio && activeKeys.length > 0) {
          const idx = Math.floor(
            hashCell(col + 17, row - 31, curSeed + 7) * activeKeys.length
          );
          const spriteTile = cache.sprites[activeKeys[idx]];
          if (spriteTile) {
            ctx.drawImage(spriteTile, drawX, drawY);
          }
        } else {
          const dIdx = Math.floor(
            hashCell(col - 9, row + 13, curSeed + 3) * cache.dithers.length
          );
          const ditherTile = cache.dithers[dIdx];
          if (ditherTile) {
            ctx.drawImage(ditherTile, drawX, drawY);
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    renderFrame();
  }, [theme, filter, pixelScale, densityLevel, seed, renderFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      renderFrame();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let rafId = 0;
    const animate = (timestamp: number) => {
      if (!lastTimestampRef.current) lastTimestampRef.current = timestamp;
      const elapsed = timestamp - lastTimestampRef.current;

      // Render at ~30fps interval (32ms) for smooth retro pixel motion with minimal CPU load
      if (elapsed >= 32) {
        const dt = Math.min(elapsed / 1000, 0.1);
        lastTimestampRef.current = timestamp;

        const { isPlaying: curPlaying, speedLevel: curSpeed } = configRef.current;
        if (curPlaying && curSpeed > 0) {
          const speedPreset = SPEED_MAP[curSpeed] || SPEED_MAP[1];
          offsetRef.current.x += speedPreset.pxPerSec * dt;
          offsetRef.current.y += speedPreset.pxPerSec * 0.65 * dt;
          renderFrame();
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(rafId);
    };
  }, [renderFrame]);

  return <canvas ref={canvasRef} id="mac-canvas" aria-hidden="true" />;
};
