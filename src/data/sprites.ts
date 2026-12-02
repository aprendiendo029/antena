export type SpriteCategory = 'pets' | 'birds' | 'parks' | 'ai';
export type MotifFilter = 'all' | SpriteCategory;

export type MainSpriteKey =
  | 'macDog'
  | 'macCat'
  | 'macBird'
  | 'pawPrints'
  | 'parkTree'
  | 'parkBench'
  | 'macAI';

export type UiSpriteKey = 'macPencil';
export type SpriteKey = MainSpriteKey | UiSpriteKey;

export interface SpriteDefinition {
  label: string;
  category?: SpriteCategory;
  rows: string[];
}

export type DitherPatternFn = (x: number, y: number) => '.' | '1';

export const SPRITES: Record<MainSpriteKey, SpriteDefinition & { category: SpriteCategory }> = {
  macDog: {
    label: 'Perro',
    category: 'pets',
    rows: [
      '................',
      '.........333....',
      '........32223...',
      '........3321333.',
      '........3322223.',
      '..3.....332233..',
      '...3...32223....',
      '...333322223....',
      '....32222223....',
      '....32222223....',
      '....33333333....',
      '....33....33....',
      '....33....33....',
      '...333...333....',
      '..111111111111..',
      '................',
    ],
  },
  macCat: {
    label: 'Gato',
    category: 'pets',
    rows: [
      '................',
      '....3.....3.....',
      '....33...33.....',
      '....3233323.....',
      '....3222223.....',
      '...231323132....',
      '....3223223.....',
      '.....32223...33.',
      '....3221223...3.',
      '....3211123...3.',
      '....3221223..33.',
      '....322222333...',
      '....3322233.....',
      '....333.333.....',
      '..11111111111...',
      '................',
    ],
  },
  macBird: {
    label: 'Pájaro',
    category: 'birds',
    rows: [
      '................',
      '................',
      '........333.....',
      '.......32223....',
      '.......3213333..',
      '......322223....',
      '.....32233223...',
      '....322311323...',
      '..3332233323....',
      '.323.322223.....',
      '......3333......',
      '.......3..3.....',
      '....222322322...',
      '..222222222222..',
      '................',
      '................',
    ],
  },
  pawPrints: {
    label: 'Huellas',
    category: 'pets',
    rows: [
      '................',
      '...33..33.......',
      '...33..33.......',
      '.33......33.....',
      '.33.3333.33.....',
      '...332233.......',
      '...333333.......',
      '................',
      '.......33..33...',
      '.......33..33...',
      '.....33......33.',
      '.....33.3333.33.',
      '.......332233...',
      '.......333333...',
      '................',
      '................',
    ],
  },
  parkTree: {
    label: 'Árbol Parque',
    category: 'parks',
    rows: [
      '......3333......',
      '....33222233....',
      '...3221221223...',
      '..321222222123..',
      '..322212212223..',
      '..322222222223..',
      '...3222332223...',
      '....33333333....',
      '.......33.......',
      '.......33.......',
      '......3333......',
      '.......33.......',
      '...1..2332..1...',
      '..121.2332.121..',
      '.12222333322221.',
      '................',
    ],
  },
  parkBench: {
    label: 'Banca Parque',
    category: 'parks',
    rows: [
      '................',
      '................',
      '................',
      '..333333333333..',
      '..322222222223..',
      '..333333333333..',
      '..322222222223..',
      '..333333333333..',
      '.33333333333333.',
      '.32222222222223.',
      '.33333333333333.',
      '...33......33...',
      '...33......33...',
      '..333......333..',
      '.11111111111111.',
      '................',
    ],
  },
  macAI: {
    label: 'IA',
    category: 'ai',
    rows: [
      '....3..3..3..3..',
      '....3..3..3..3..',
      '..333333333333..',
      '..322222222223..',
      '3332111111112333',
      '..321331133323..',
      '..323113113123..',
      '3332333311312333',
      '..323113113123..',
      '..323113133323..',
      '3332111111112333',
      '..322222222223..',
      '..333333333333..',
      '....3..3..3..3..',
      '....3..3..3..3..',
      '................',
    ],
  },
};

export const UI_SPRITES: Record<UiSpriteKey, SpriteDefinition> = {
  macPencil: {
    label: 'Lápiz',
    rows: [
      '................',
      '...........33...',
      '..........3113..',
      '.........31113..',
      '........33333...',
      '.......32213....',
      '......32213.....',
      '.....32213......',
      '....32213.......',
      '...32213........',
      '..31113.........',
      '..3113..........',
      '..333...........',
      '..33............',
      '................',
      '................',
    ],
  },
};

export const DITHER_PATTERNS: DitherPatternFn[] = [
  // Spaced dots
  (x, y) => (x % 4 === 0 && y % 4 === 0 ? '1' : '.'),
  // Soft diagonal
  (x, y) => ((x + y) % 8 === 0 ? '1' : '.'),
  // Minimalist cross
  (x, y) => ((x === 7 && y >= 6 && y <= 8) || (y === 7 && x >= 6 && x <= 8) ? '1' : '.'),
];

export const GUESTBOOK_STAMPS: MainSpriteKey[] = [
  'macDog',
  'macCat',
  'macBird',
  'parkTree',
  'parkBench',
  'pawPrints',
];

export function getSpriteByKey(key: SpriteKey): SpriteDefinition | undefined {
  if (key in SPRITES) {
    return SPRITES[key as MainSpriteKey];
  }
  if (key in UI_SPRITES) {
    return UI_SPRITES[key as UiSpriteKey];
  }
  return undefined;
}

export function getActiveSpriteKeys(filter: MotifFilter): MainSpriteKey[] {
  const allKeys = Object.keys(SPRITES) as MainSpriteKey[];
  if (filter === 'all') return allKeys;
  return allKeys.filter((k) => SPRITES[k].category === filter);
}
