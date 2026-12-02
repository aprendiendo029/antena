import React, { useEffect, useRef, useCallback } from 'react';
import {
  DITHER_PATTERNS,
  getActiveSpriteKeys,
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

  // Store latest render config in ref so requestAnimationFrame loop doesn't tear down on prop change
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

    ctx.fillStyle = curTheme.bg;
    ctx.fillRect(0, 0, w, h);

    const activeKeys = getActiveSpriteKeys(curFilter);
    const density = DENSITY_MAP[curDensityLevel] || DENSITY_MAP[2];
    const spriteColors = {
      light: curTheme.tileLight,
      mid: curTheme.tileMid,
      dark: curTheme.tileDark,
    };

    const offsetX = offsetRef.current.x;
    const offsetY = offsetRef.current.y;

    const startCol = Math.floor(offsetX / tileSize) - 1;
    const endCol = Math.ceil((offsetX + w) / tileSize) + 1;
    const startRow = Math.floor(offsetY / tileSize) - 1;
    const endRow = Math.ceil((offsetY + h) / tileSize) + 1;

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const drawX = col * tileSize - offsetX;
        const drawY = row * tileSize - offsetY;

        ctx.strokeStyle = curTheme.gridLine;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.floor(drawX) + 0.5, Math.floor(drawY) + 0.5, tileSize, tileSize);

        const rnd = hashCell(col, row, curSeed);
        if (rnd < density.iconRatio && activeKeys.length > 0) {
          const idx = Math.floor(
            hashCell(col + 17, row - 31, curSeed + 7) * activeKeys.length
          );
          const sprite = SPRITES[activeKeys[idx]];
          drawSprite(ctx, sprite.rows, drawX, drawY, px, spriteColors);
        } else {
          const dIdx = Math.floor(
            hashCell(col - 9, row + 13, curSeed + 3) * DITHER_PATTERNS.length
          );
          drawDitherTile(
            ctx,
            DITHER_PATTERNS[dIdx],
            drawX,
            drawY,
            px,
            curTheme.tileLight
          );
        }
      }
    }
  }, []);

  // Re-render immediately when visual properties change
  useEffect(() => {
    renderFrame();
  }, [theme, filter, pixelScale, densityLevel, seed, renderFrame]);

  // Setup resize listener & animation loop once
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
      const dt = Math.min((timestamp - lastTimestampRef.current) / 1000, 0.1);
      lastTimestampRef.current = timestamp;

      const { isPlaying: curPlaying, speedLevel: curSpeed } = configRef.current;
      if (curPlaying && curSpeed > 0) {
        const speedPreset = SPEED_MAP[curSpeed] || SPEED_MAP[1];
        offsetRef.current.x += speedPreset.pxPerSec * dt;
        offsetRef.current.y += speedPreset.pxPerSec * 0.65 * dt;
        renderFrame();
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
