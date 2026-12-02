import test from 'node:test';
import assert from 'node:assert/strict';
import { buildThemeFromHSL } from './theme';
import { hashCell } from './canvas';
import { SPRITES, UI_SPRITES, getActiveSpriteKeys, DITHER_PATTERNS } from '../data/sprites';
import {
  getBookStatusLabel,
  getCurrentReadingBook,
  formatQuoteText,
  INITIAL_BOOKS,
} from '../data/defaults';
import { formatPomodoroTime } from '../hooks/usePomodoro';

test('buildThemeFromHSL creates light theme when lightness >= 50 and dark theme when < 50', () => {
  const lightTheme = buildThemeFromHSL(60, 8, 84);
  assert.equal(lightTheme.bg, 'hsl(60, 5%, 84%)');
  assert.equal(lightTheme.ink, 'hsl(60, 3%, 11%)');

  const darkTheme = buildThemeFromHSL(200, 50, 24);
  assert.equal(darkTheme.bg, 'hsl(200, 24%, 24%)');
  assert.equal(darkTheme.ink, 'hsl(200, 8%, 93%)');
});

test('hashCell produces deterministic pseudo-random numbers in [0, 1)', () => {
  const h1 = hashCell(5, 10, 1984);
  const h2 = hashCell(5, 10, 1984);
  const h3 = hashCell(6, 10, 1984);

  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.ok(h1 >= 0 && h1 < 1);
  assert.ok(h3 >= 0 && h3 < 1);
});

test('all 16x16 sprites have 16 rows of 16 characters each', () => {
  const allSprites = [...Object.values(SPRITES), ...Object.values(UI_SPRITES)];
  for (const sprite of allSprites) {
    assert.equal(sprite.rows.length, 16, `Sprite ${sprite.label} should have 16 rows`);
    for (const row of sprite.rows) {
      assert.equal(row.length, 16, `Sprite ${sprite.label} row should have 16 chars`);
    }
  }
});

test('getActiveSpriteKeys filters correctly by motif category', () => {
  assert.equal(getActiveSpriteKeys('all').length, 7);
  assert.deepEqual(getActiveSpriteKeys('parks'), ['parkTree', 'parkBench']);
  assert.deepEqual(getActiveSpriteKeys('pets'), ['macDog', 'macCat', 'pawPrints']);
  assert.deepEqual(getActiveSpriteKeys('birds'), ['macBird']);
  assert.deepEqual(getActiveSpriteKeys('ai'), ['macAI']);
});

test('dither patterns return valid pixel markers', () => {
  assert.equal(DITHER_PATTERNS.length, 3);
  assert.equal(DITHER_PATTERNS[0](0, 0), '1');
  assert.equal(DITHER_PATTERNS[0](1, 0), '.');
  assert.equal(DITHER_PATTERNS[1](4, 4), '1');
  assert.equal(DITHER_PATTERNS[2](7, 7), '1');
});

test('book helpers compute status labels and find current reading book', () => {
  assert.equal(getBookStatusLabel(0), 'Pendiente');
  assert.equal(getBookStatusLabel(50), 'Leyendo');
  assert.equal(getBookStatusLabel(100), 'Terminado');

  const current = getCurrentReadingBook(INITIAL_BOOKS);
  assert.equal(current?.title, 'The Design of Everyday Things');
});

test('formatQuoteText wraps unquoted text in curly quotes', () => {
  assert.equal(formatQuoteText('Hola mundo'), '“Hola mundo”');
  assert.equal(formatQuoteText('“Ya tiene comillas”'), '“Ya tiene comillas”');
});

test('formatPomodoroTime formats seconds as MM:SS', () => {
  assert.equal(formatPomodoroTime(25 * 60), '25:00');
  assert.equal(formatPomodoroTime(65), '01:05');
  assert.equal(formatPomodoroTime(0), '00:00');
});
