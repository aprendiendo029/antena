import { MainSpriteKey } from './sprites';

export type SectionKey = 'home' | 'notas' | 'libros' | 'quotes' | 'visitas';

export interface NoteItem {
  date: string;
  text: string;
}

export interface BookItem {
  title: string;
  author: string;
  status: 'Leyendo' | 'Terminado' | 'Pendiente';
  progress: number;
}

export interface QuoteItem {
  text: string;
  author: string;
}

export interface GuestbookEntry {
  name: string;
  stamp: MainSpriteKey;
  date: string;
  msg: string;
}

export interface SpeedPreset {
  pxPerSec: number;
  label: string;
}

export interface DensityPreset {
  iconRatio: number;
  label: string;
}

export const SECTION_TITLES: Record<SectionKey, string> = {
  home: 'Home.md',
  notas: 'Notas_Personales.txt',
  libros: 'Biblioteca_Libros.db',
  quotes: 'Quotes_Favoritas.txt',
  visitas: 'Libro_de_Visitas.log',
};

export const DEFAULT_HSL = {
  hue: 60,
  saturation: 8,
  lightness: 84,
};

export const DEFAULT_MOOD = 'Caminando con café y editando el videoblog del domingo.';

export const INITIAL_NOTES: NoteItem[] = [
  {
    date: 'Hoy',
    text: 'Probar el tapete con tonos verde salvia y velocidad suave para lectura prolongada.',
  },
  {
    date: 'Ayer',
    text: 'Paseo matutino en el parque: los pájaros se escuchaban mejor cerca de la banca sur.',
  },
  {
    date: '24 Nov',
    text: 'Ideas de interfaz: mantener sombras duras de 5px y bordes de 2px en todas las tarjetas.',
  },
];

export const INITIAL_BOOKS: BookItem[] = [
  {
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    status: 'Leyendo',
    progress: 65,
  },
  {
    title: 'Walden',
    author: 'Henry David Thoreau',
    status: 'Terminado',
    progress: 100,
  },
  {
    title: 'Creative Selection',
    author: 'Ken Kocienda',
    status: 'Terminado',
    progress: 100,
  },
  {
    title: 'La vida secreta de los árboles',
    author: 'Peter Wohlleben',
    status: 'Pendiente',
    progress: 10,
  },
];

export const INITIAL_QUOTES: QuoteItem[] = [
  {
    text: '“La simplicidad es la máxima sofisticación.”',
    author: 'Leonardo da Vinci',
  },
  {
    text: '“El buen diseño es tan poco diseño como sea posible.”',
    author: 'Dieter Rams',
  },
  {
    text: '“En cada paseo con la naturaleza uno recibe mucho más de lo que busca.”',
    author: 'John Muir',
  },
  {
    text: '“Hasta que uno no ha amado a un animal, una parte del alma permanece dormida.”',
    author: 'Anatole France',
  },
];

export const INITIAL_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    name: 'Sofía',
    stamp: 'macCat',
    date: 'Hoy',
    msg: '¡Me encantó el tapete pixelado! Te recomiendo leer "El arte de caminar".',
  },
  {
    name: 'Mateo',
    stamp: 'parkTree',
    date: 'Ayer',
    msg: 'Gran videoblog en el parque, la estética Mac clásica se siente súper acogedora.',
  },
  {
    name: 'Elena',
    stamp: 'macBird',
    date: '26 Nov',
    msg: 'Dejo mi sello de pájaro mientras escucho la brisa y leo tus reseñas.',
  },
];

export const SPEED_MAP: SpeedPreset[] = [
  { pxPerSec: 0, label: 'Pausado' },
  { pxPerSec: 9, label: 'Suave' },
  { pxPerSec: 18, label: 'Lento' },
  { pxPerSec: 32, label: 'Medio' },
  { pxPerSec: 52, label: 'Dinámico' },
];

export const DENSITY_MAP: Record<number, DensityPreset> = {
  1: { iconRatio: 0.25, label: 'Minimalista' },
  2: { iconRatio: 0.45, label: 'Equilibrada' },
  3: { iconRatio: 0.72, label: 'Completa' },
};

export const STORAGE_KEYS = {
  NICKNAME: 'mac_blog_nickname',
  MOOD: 'mac_blog_mood',
  NOTES: 'mac_blog_notes',
  BOOKS: 'mac_blog_books',
  QUOTES: 'mac_blog_quotes',
  GUESTBOOK: 'mac_blog_guestbook',
} as const;

export function getBookStatusLabel(progress: number): 'Terminado' | 'Leyendo' | 'Pendiente' {
  if (progress >= 100) return 'Terminado';
  if (progress > 0) return 'Leyendo';
  return 'Pendiente';
}

export function getCurrentReadingBook(books: BookItem[]): BookItem | undefined {
  return books.find((b) => b.progress > 0 && b.progress < 100) || books[0];
}

export function formatQuoteText(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('“') ? trimmed : `“${trimmed}”`;
}
