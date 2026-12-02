import { DitherPatternFn } from '../data/sprites';

export interface SpriteRenderColors {
  light: string;
  mid: string;
  dark: string;
}

/**
 * Generates a deterministic pseudo-random number in [0, 1) for cell (col, row).
 * Enables an infinite drifting pixel carpet without storing millions of cells in memory.
 */
export function hashCell(col: number, row: number, seed: number): number {
  let n = Math.imul(col, 374761393) + Math.imul(row, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Draws a 16x16 sprite onto a 2D canvas context with crisp pixel edges.
 */
export function drawSprite(
  targetCtx: CanvasRenderingContext2D,
  spriteRows: string[],
  startX: number,
  startY: number,
  pxSize: number,
  colors: SpriteRenderColors
): void {
  for (let r = 0; r < 16; r++) {
    const rowStr = spriteRows[r];
    if (!rowStr) continue;
    for (let c = 0; c < 16; c++) {
      const ch = rowStr[c];
      if (ch === '.') continue;
      if (ch === '1') targetCtx.fillStyle = colors.light;
      else if (ch === '2') targetCtx.fillStyle = colors.mid;
      else targetCtx.fillStyle = colors.dark;
      targetCtx.fillRect(
        Math.floor(startX + c * pxSize),
        Math.floor(startY + r * pxSize),
        Math.ceil(pxSize),
        Math.ceil(pxSize)
      );
    }
  }
}

/**
 * Draws a 16x16 dithering pattern cell onto a 2D canvas context.
 */
export function drawDitherTile(
  targetCtx: CanvasRenderingContext2D,
  patternFn: DitherPatternFn,
  startX: number,
  startY: number,
  pxSize: number,
  color: string
): void {
  targetCtx.fillStyle = color;
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      if (patternFn(c, r) !== '.') {
        targetCtx.fillRect(
          Math.floor(startX + c * pxSize),
          Math.floor(startY + r * pxSize),
          Math.ceil(pxSize),
          Math.ceil(pxSize)
        );
      }
    }
  }
}
