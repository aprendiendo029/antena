import test from 'node:test';
import assert from 'node:assert/strict';
import { buildThemeFromHSL } from './theme';
import { hashCell } from './canvas';
import { FABULOSO_FRED_PAD_FREQUENCIES } from './audio';
import { SPRITES, UI_SPRITES, getActiveSpriteKeys, DITHER_PATTERNS } from '../data/sprites';
import {
  BLOG_SECTIONS_ORDER,
  filterAndSortArticles,
  formatScratchpadAsPlainText,
  getRelatedArticles,
  INITIAL_ARTICLES,
  INITIAL_BOOK_REVIEWS,
  INITIAL_CURATED_QUOTES,
  INITIAL_PODCASTS,
  INITIAL_SCRATCHPAD_ITEMS,
  INITIAL_VIDEOS,
  matchesReadingTimeFilter,
  PODCAST_CATEGORIES,
  SCRATCHPAD_CATEGORIES,
  SECTION_META,
  selectFabulosoFredBatch,
} from '../data/blogContent';
import { buildFredMonochromeRamp } from '../hooks/useTheme';
import { formatPomodoroTime } from '../hooks/usePomodoro';

test('buildThemeFromHSL creates light theme when lightness >= 50 and dark theme when < 50', () => {
  const lightTheme = buildThemeFromHSL(60, 8, 84);
  assert.equal(lightTheme.bg, 'hsl(60, 5%, 84%)');
  assert.equal(lightTheme.ink, 'hsl(60, 3%, 11%)');

  const darkTheme = buildThemeFromHSL(200, 50, 24);
  assert.equal(darkTheme.bg, 'hsl(200, 24%, 24%)');
  assert.equal(darkTheme.ink, 'hsl(200, 8%, 93%)');
});

test('buildFredMonochromeRamp synchronizes dark badges with active hue and preserves 0% grayscale when neutral', () => {
  const lavenderRamp = buildFredMonochromeRamp(265, 50);
  assert.ok(lavenderRamp.padWinner.startsWith('hsl(265,'));
  assert.ok(lavenderRamp.inkLight.startsWith('hsl(265,'));

  const neutralRamp = buildFredMonochromeRamp(120, 4);
  assert.equal(neutralRamp.padWinner, 'hsl(120, 0%, 21%)');
  assert.equal(neutralRamp.inkLight, 'hsl(120, 0%, 96%)');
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

test('all 6 blog sections and Home have exact required Spanish labels and subtitles', () => {
  assert.deepEqual(BLOG_SECTIONS_ORDER, [
    'apuntes',
    'resenas',
    'videos',
    'podcast',
    'quotes',
    'espacio',
  ]);
  assert.equal(SECTION_META.resenas.label, 'Libros');
  assert.equal(SECTION_META.videos.label, 'Videos');
  assert.equal(SECTION_META.podcast.label, 'Podcast');
  assert.equal(SECTION_META.espacio.label, 'Temporal');

  assert.equal(
    SECTION_META.home.subtitle,
    'Hola, aquí puedes customizar tus colores y tu panel de fondo'
  );
  assert.equal(
    SECTION_META.apuntes.subtitle,
    'Aquí nuestros artículos y notas de tu interés'
  );
  assert.equal(
    SECTION_META.resenas.subtitle,
    'Aquí las reseñas de los libros que nos han gustado'
  );
  assert.equal(
    SECTION_META.videos.subtitle,
    'Aquí nuestra versión en video de nuestros apuntes'
  );
  assert.equal(
    SECTION_META.podcast.subtitle,
    'Episodios, conversaciones y cápsulas de audio de antena'
  );
  assert.equal(
    SECTION_META.quotes.subtitle,
    'Aquí las frases que acompañan nuestro día a día'
  );
  assert.equal(
    SECTION_META.espacio.subtitle,
    'Aquí un espacio temporal para tus ideas relámpago, wish list de cosas que quieres hacer (libros a leer, series por ver, películas por ver, recetas que quieres cocinar, cosas que quieres hacer)'
  );
});

test('Apuntes evergreen dataset has 20+ articles, featured monthly article, and Fabuloso Fred 12-pad batching', () => {
  assert.ok(INITIAL_ARTICLES.length >= 20, 'Should have 20+ evergreen articles');
  const featured = INITIAL_ARTICLES.find((a) => a.isFeaturedNew);
  assert.ok(featured, 'Should include a featured monthly article');

  // Fabuloso Fred 12-pad batch prioritizes unread articles
  const firstTwelveIds = INITIAL_ARTICLES.slice(0, 12).map((a) => a.id);
  const batchWhenFirstTwelveRead = selectFabulosoFredBatch(
    INITIAL_ARTICLES,
    firstTwelveIds,
    5
  );
  assert.equal(batchWhenFirstTwelveRead.length, 12);
  for (const item of batchWhenFirstTwelveRead) {
    assert.ok(
      !firstTwelveIds.includes(item.id),
      'Unread articles should be prioritized over read articles in 12-pad batch'
    );
  }

  // 12 pad frequencies exist for Web Audio synthesizer
  assert.equal(FABULOSO_FRED_PAD_FREQUENCIES.length, 12);
});

test('Apuntes timeless discovery filters and related articles helper work accurately', () => {
  assert.equal(matchesReadingTimeFilter(2, 'fast'), true);
  assert.equal(matchesReadingTimeFilter(5, 'fast'), false);
  assert.equal(matchesReadingTimeFilter(5, 'coffee'), true);
  assert.equal(matchesReadingTimeFilter(8, 'deep'), true);

  const shortestSorted = filterAndSortArticles(INITIAL_ARTICLES, {
    category: 'Todos',
    readingTimeFilter: 'all',
    searchQuery: '',
    sortMode: 'shortest',
  });
  assert.ok(
    shortestSorted[0].readingMinutes <=
      shortestSorted[shortestSorted.length - 1].readingMinutes
  );

  const relatosFast = filterAndSortArticles(INITIAL_ARTICLES, {
    category: 'Relatos',
    readingTimeFilter: 'deep',
    searchQuery: '',
    sortMode: 'discovery',
  });
  assert.ok(relatosFast.length >= 2);
  assert.ok(relatosFast.every((a) => a.category === 'Relatos' && a.readingMinutes >= 7));

  const related = getRelatedArticles(INITIAL_ARTICLES[0], INITIAL_ARTICLES);
  assert.equal(related.length, 2);
  assert.ok(related.every((r) => r.id !== INITIAL_ARTICLES[0].id));
});

test('editorial datasets (books, videos, podcasts, quotes) and 6 scratchpad categories are populated', () => {
  assert.ok(INITIAL_BOOK_REVIEWS.length >= 15);
  assert.ok(INITIAL_VIDEOS.length >= 12);
  assert.ok(INITIAL_PODCASTS.length >= 6);
  assert.equal(INITIAL_PODCASTS.filter((p) => p.isNew).length, 1);
  assert.ok(PODCAST_CATEGORIES.length >= 4);
  assert.ok(INITIAL_CURATED_QUOTES.length >= 15);
  assert.equal(SCRATCHPAD_CATEGORIES.length, 6);

  const exported = formatScratchpadAsPlainText(INITIAL_SCRATCHPAD_ITEMS, 'Carla');
  assert.ok(exported.includes('MI ESPACIO TEMPORAL (Carla)'));
  assert.ok(exported.includes('[IDEAS RELÁMPAGO]'));
  assert.ok(exported.includes('[LIBROS A LEER]'));
});

test('formatPomodoroTime formats seconds as MM:SS', () => {
  assert.equal(formatPomodoroTime(25 * 60), '25:00');
  assert.equal(formatPomodoroTime(65), '01:05');
  assert.equal(formatPomodoroTime(0), '00:00');
});
