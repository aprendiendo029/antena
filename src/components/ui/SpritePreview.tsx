import React, { useEffect, useRef } from 'react';
import { SpriteKey, getSpriteByKey } from '../../data/sprites';
import { drawSprite } from '../../utils/canvas';
import { MacTheme } from '../../utils/theme';

export interface SpritePreviewProps {
  spriteKey: SpriteKey;
  theme: MacTheme;
  width?: number;
  height?: number;
  className?: string;
}

export const SpritePreview: React.FC<SpritePreviewProps> = ({
  spriteKey,
  theme,
  width = 32,
  height = 32,
  className = 'w-8 h-8',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sprite = getSpriteByKey(spriteKey);
    if (!canvas || !sprite) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const px = canvas.width / 16;

    drawSprite(ctx, sprite.rows, 0, 0, px, {
      light: theme.tileLight,
      mid: theme.tileMid,
      dark: theme.ink,
    });
  }, [spriteKey, theme, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      data-sprite={spriteKey}
      className={`sprite-preview pixelated-canvas ${className}`.trim()}
      aria-hidden="true"
    />
  );
};
