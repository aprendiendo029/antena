import React, { useEffect, useRef, useCallback } from 'react';
import { MacTheme } from '../utils/theme';

export interface ColorWheelProps {
  hue: number;
  saturation: number;
  lightness: number;
  theme: MacTheme;
  onChangeHueSaturation: (hue: number, saturation: number) => void;
}

export const ColorWheel: React.FC<ColorWheelProps> = ({
  hue,
  saturation,
  lightness,
  theme,
  onChangeHueSaturation,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    const wheelCanvas = canvasRef.current;
    if (!wheelCanvas) return;
    const wheelCtx = wheelCanvas.getContext('2d');
    if (!wheelCtx) return;

    const size = wheelCanvas.width;
    const radius = size / 2;
    const img = wheelCtx.createImageData(size, size);
    const data = img.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - radius;
        const dy = y - radius;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;

        if (dist <= radius) {
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          const h = (angle + 360) % 360;
          const sat = Math.min(1, dist / radius);
          const light = lightness / 100;

          const c = (1 - Math.abs(2 * light - 1)) * sat;
          const xVal = c * (1 - Math.abs(((h / 60) % 2) - 1));
          const m = light - c / 2;
          let r = 0;
          let g = 0;
          let b = 0;

          if (h < 60) [r, g, b] = [c, xVal, 0];
          else if (h < 120) [r, g, b] = [xVal, c, 0];
          else if (h < 180) [r, g, b] = [0, c, xVal];
          else if (h < 240) [r, g, b] = [0, xVal, c];
          else if (h < 300) [r, g, b] = [xVal, 0, c];
          else [r, g, b] = [c, 0, xVal];

          data[idx] = Math.round((r + m) * 255);
          data[idx + 1] = Math.round((g + m) * 255);
          data[idx + 2] = Math.round((b + m) * 255);
          data[idx + 3] = 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }

    wheelCtx.putImageData(img, 0, 0);

    // Selected color indicator dot
    const rad = (hue * Math.PI) / 180;
    const distPx = (saturation / 100) * (radius - 4);
    const px = radius + Math.cos(rad) * distPx;
    const py = radius + Math.sin(rad) * distPx;

    wheelCtx.beginPath();
    wheelCtx.arc(px, py, 6, 0, Math.PI * 2);
    wheelCtx.fillStyle = theme.surface;
    wheelCtx.fill();
    wheelCtx.lineWidth = 2;
    wheelCtx.strokeStyle = theme.ink;
    wheelCtx.stroke();
  }, [hue, saturation, lightness, theme]);

  const pickColorFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const wheelCanvas = canvasRef.current;
      if (!wheelCanvas) return;
      const rect = wheelCanvas.getBoundingClientRect();
      const radius = rect.width / 2;
      const dx = clientX - (rect.left + radius);
      const dy = clientY - (rect.top + radius);
      const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

      const nextHue = (angle + 360) % 360;
      const nextSat = Math.round((dist / radius) * 100);
      onChangeHueSaturation(nextHue, nextSat);
    },
    [onChangeHueSaturation]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    pickColorFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    pickColorFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  return (
    <canvas
      ref={canvasRef}
      id="color-wheel"
      width={156}
      height={156}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      aria-label="Rueda de espectro de colores"
    />
  );
};
