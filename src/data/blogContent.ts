import { MainSpriteKey } from './sprites';

export type SectionKey =
  | 'home'
  | 'apuntes'
  | 'resenas'
  | 'videos'
  | 'quotes'
  | 'espacio';

export interface NavSectionMeta {
  key: SectionKey;
  label: string;
  shortLabel: string;
  windowTitle: string;
  subtitle: string;
  sprite: MainSpriteKey;
  badge: string;
}

export const SECTION_META: Record<SectionKey, NavSectionMeta> = {
  home: {
    key: 'home',
    label: 'Home',
    shortLabel: 'Home',
    windowTitle: 'Estudio_de_Diseno.app',
    subtitle: 'Hola, aquí puedes customizar tus colores y tu panel de fondo',
    sprite: 'parkTree',
    badge: 'Personalización GUI',
  },
  apuntes: {
    key: 'apuntes',
    label: 'Apuntes',
    shortLabel: 'Apuntes',
    windowTitle: 'Apuntes_Editorial.doc',
    subtitle: 'Aquí nuestros artículos y notas de tu interés',
    sprite: 'parkBench',
    badge: 'Artículos y ensayos',
  },
  resenas: {
    key: 'resenas',
    label: 'Reseñas',
    shortLabel: 'Reseñas',
    windowTitle: 'Resenas_Libros.db',
    subtitle: 'Aquí las reseñas de los libros que nos han gustado',
    sprite: 'macCat',
    badge: 'Biblioteca comentada',
  },
  videos: {
    key: 'videos',
    label: 'Trailers y Videos',
    shortLabel: 'Videos',
    windowTitle: 'QuickTime_Videos.mov',
    subtitle: 'Aquí nuestra versión en video de nuestros apuntes',
    sprite: 'macBird',
    badge: 'Videoblog y cápsulas',
  },
  quotes: {
    key: 'quotes',
    label: 'Quotes',
    shortLabel: 'Quotes',
    windowTitle: 'Quotes_Diarias.txt',
    subtitle: 'Aquí las frases que acompañan nuestro día a día',
    sprite: 'pawPrints',
    badge: 'Frases de cabecera',
  },
  espacio: {
    key: 'espacio',
    label: 'Mi espacio temporal',
    shortLabel: 'Mi espacio',
    windowTitle: 'Mi_Espacio_Temporal.mem',
    subtitle:
      'Aquí un espacio temporal para tus ideas relámpago, wish list de cosas que quieres hacer (libros a leer, series por ver, películas por ver, recetas que quieres cocinar, cosas que quieres hacer)',
    sprite: 'macDog',
    badge: 'Memoria local en navegador',
  },
};

export const BLOG_SECTIONS_ORDER: SectionKey[] = [
  'apuntes',
  'resenas',
  'videos',
  'quotes',
  'espacio',
];

export interface ArticleItem {
  id: string;
  title: string;
  excerpt: string;
  category: 'Diseño Lento' | 'Parques y Ciudad' | 'Tecnología Retro' | 'Vida Cotidiana';
  readingTime: string;
  date: string;
  sprite: MainSpriteKey;
  content: string[];
}

export interface BookReviewItem {
  id: string;
  title: string;
  author: string;
  year: string;
  rating: number; // 1 to 5
  category: 'Diseño y Tecnología' | 'Naturaleza y Ensayo' | 'Ficción y Crónica';
  takeaway: string;
  sprite: MainSpriteKey;
  reviewParagraphs: string[];
  favoriteQuote: string;
}

export interface VideoEpisodeItem {
  id: string;
  episodeNumber: string;
  title: string;
  duration: string;
  date: string;
  topic: 'Paseos y Parques' | 'Lecturas en Banca' | 'Bitácora Macintosh';
  summary: string;
  sprite: MainSpriteKey;
  embedUrl?: string;
  chapters: { time: string; label: string }[];
  transcriptNote: string;
}

export interface CuratedQuoteItem {
  id: string;
  text: string;
  author: string;
  source: string;
  theme: 'Simplicidad y Diseño' | 'Naturaleza y Caminatas' | 'Lectura y Calma' | 'Animales y Vida';
  isFeatured?: boolean;
}

export type ScratchpadCategory =
  | 'Ideas relámpago'
  | 'Libros a leer'
  | 'Series por ver'
  | 'Películas por ver'
  | 'Recetas por cocinar'
  | 'Cosas por hacer';

export const SCRATCHPAD_CATEGORIES: {
  category: ScratchpadCategory;
  placeholder: string;
  sprite: MainSpriteKey;
}[] = [
  {
    category: 'Ideas relámpago',
    placeholder: 'Ej. Grabar el sonido del viento entre los fresnos al amanecer...',
    sprite: 'macAI',
  },
  {
    category: 'Libros a leer',
    placeholder: 'Ej. El arte de caminar — Henry David Thoreau...',
    sprite: 'parkBench',
  },
  {
    category: 'Series por ver',
    placeholder: 'Ej. Halt and Catch Fire (temporada 1)...',
    sprite: 'macCat',
  },
  {
    category: 'Películas por ver',
    placeholder: 'Ej. Perfect Days — Wim Wenders...',
    sprite: 'macBird',
  },
  {
    category: 'Recetas por cocinar',
    placeholder: 'Ej. Pan de masa madre con romero y aceite de oliva...',
    sprite: 'parkTree',
  },
  {
    category: 'Cosas por hacer',
    placeholder: 'Ej. Visitar el jardín botánico este sábado con libreta de dibujo...',
    sprite: 'macDog',
  },
];

export interface ScratchpadItem {
  id: string;
  category: ScratchpadCategory;
  text: string;
  completed: boolean;
  createdAt: string;
}

export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'art-1',
    title: 'Elogio de las interfaces de 1-bit: por qué menos colores nos ayudan a pensar mejor',
    excerpt:
      'Una reflexión sobre el contraste nítido del Macintosh System 7, la ausencia de notificaciones ruidosas y el placer de leer sin distracciones.',
    category: 'Tecnología Retro',
    readingTime: '4 min lectura',
    date: '02 Dic 2026',
    sprite: 'macAI',
    content: [
      'Cuando encendíamos un Macintosh clásico a finales de los años ochenta, la pantalla no competía por nuestra dopamina con degradados infinitos ni burbujas flotantes. Había tinta oscura, papel luminoso y bordes de dos píxeles que delimitaban con honestidad dónde empezaba y dónde terminaba cada ventana.',
      'Esa restricción técnica produjo una claridad editorial difícil de encontrar hoy. Al limitar la paleta a un solo matiz y sus tramas de puntos (dithering), la jerarquía dependía por completo de la tipografía, la proporción y el ritmo espacial.',
      'En ANTENA.OS retomamos esa filosofía: permitir que cada visitante elija el tinte exacto de su escritorio —desde el gris cálido original hasta un verde salvia o un modo nocturno profundo— para que la lectura vuelva a sentirse como abrir un cuaderno propio en una banca tranquila.',
    ],
  },
  {
    id: 'art-2',
    title: 'Bitácora de bancas: tres parques arbolados para leer toda una mañana de domingo',
    excerpt:
      'Recorrido por senderos con sombra, café en termo y las mejores esquinas donde el ruido de la ciudad cede ante los pájaros.',
    category: 'Parques y Ciudad',
    readingTime: '5 min lectura',
    date: '28 Nov 2026',
    sprite: 'parkBench',
    content: [
      'No todas las bancas de parque fueron diseñadas para la lectura prolongada. Las mejores comparten tres cualidades invisibles a primera vista: respaldo ligeramente inclinado, la copa de un árbol caducifolio que filtre el sol del mediodía y cierta distancia respecto a las avenidas principales.',
      'Durante las últimas semanas llevé un pequeño mapa en papel para registrar a qué hora cantan más las aves y dónde corren libremente los perros sin interrumpir el silencio de quienes leen.',
      'El resultado es una invitación a caminar sin prisa: elegir un solo capítulo difícil, dejar el teléfono en modo avión y permitir que el ritmo del parque marque las pausas entre párrafo y párrafo.',
    ],
  },
  {
    id: 'art-3',
    title: 'Jardines digitales frente al río infinito de las redes sociales',
    excerpt:
      'Cómo cultivar un rincón personal en la web donde las notas crecen con el tiempo en lugar de desaparecer en veinticuatro horas.',
    category: 'Diseño Lento',
    readingTime: '6 min lectura',
    date: '21 Nov 2026',
    sprite: 'parkTree',
    content: [
      'El formato de línea de tiempo cronológica nos acostumbró a escribir sólo aquello que parece urgente hoy y caduca mañana. Un jardín digital propone exactamente lo contrario: plantar apuntes breves, podarlos cuando encontramos mejores argumentos y enlazarlos con nuestras lecturas.',
      'Al organizar este blog en cinco habitaciones claras —Apuntes, Reseñas, Trailers y Videos, Quotes y un Espacio Temporal para quien nos visita—, buscamos que cada visita sea deliberada.',
      'Un sitio web personal no tiene por qué ser una vitrina corporativa; puede ser una cabaña gráfica con ventanas pixeladas donde siempre hay una taza caliente y una lista de libros pendientes.',
    ],
  },
  {
    id: 'art-4',
    title: 'Pasear con perros y gatos: lo que las mascotas nos enseñan sobre la atención plena',
    excerpt:
      'Observaciones cotidianas sobre cómo un perro que olfatea cada árbol o un gato al sol redefinen nuestra prisa diaria.',
    category: 'Vida Cotidiana',
    readingTime: '3 min lectura',
    date: '14 Nov 2026',
    sprite: 'macDog',
    content: [
      'Salir a caminar con un perro cambia inmediatamente la velocidad del paseo. Lo que para nosotros es una recta de cuatrocientos metros hacia la panadería, para ellos es un archivo riquísimo de historias escritas al pie de cada árbol.',
      'En casa, los gatos ejercen la lección complementaria: encontrar el único rectángulo de sol sobre la alfombra y habitarlo sin culpa durante dos horas seguidas.',
      'Por eso poblamos el tapete de fondo con sus siluetas de 16×16 píxeles: como recordatorio constante de que la curiosidad y el descanso son igual de importantes que cualquier lista de tareas.',
    ],
  },
];

export const INITIAL_BOOK_REVIEWS: BookReviewItem[] = [
  {
    id: 'rev-1',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    year: '1988 / Ed. Revisada',
    rating: 5,
    category: 'Diseño y Tecnología',
    takeaway:
      'Un objeto bien diseñado no necesita manual de instrucciones: sus propias formas comunican cómo debe usarse.',
    sprite: 'macAI',
    reviewParagraphs: [
      'Leer a Don Norman mientras diseñamos interfaces digitales es un antídoto contra la complejidad innecesaria. A través de puertas mal señalizadas, interruptores confusos y teteras imposibles, Norman demuestra que cuando un usuario comete un error, casi siempre es culpa del diseño y no de la persona.',
      'Su concepto de "affordances" (prestaciones perceptibles) explica por qué los botones del Macintosh clásico, con su borde de 2 píxeles y su sombra desplazada, siguen siendo tan satisfactorios: invitan físicamente a ser pulsados.',
    ],
    favoriteQuote:
      '“El buen diseño es en realidad mucho más difícil de notar que el mal diseño, en parte porque el buen diseño se ajusta tan bien a nuestras necesidades que se vuelve invisible.”',
  },
  {
    id: 'rev-2',
    title: 'Walden, o la vida en los bosques',
    author: 'Henry David Thoreau',
    year: '1854',
    rating: 5,
    category: 'Naturaleza y Ensayo',
    takeaway:
      'Simplificar nuestras posesiones y rutinas devuelve el tiempo mental necesario para observar el mundo natural.',
    sprite: 'parkTree',
    reviewParagraphs: [
      'Leído en una banca de parque, Walden deja de ser un manifiesto lejano del siglo XIX y se convierte en una conversación íntima sobre cuánto ruido toleramos sin darnos cuenta.',
      'Las páginas dedicadas a los sonidos del bosque, el cambio de las estaciones en la laguna y la economía doméstica siguen teniendo una frescura asombrosa para cualquiera que busque una relación más serena con la tecnología.',
    ],
    favoriteQuote:
      '“Fui a los bosques porque quería vivir deliberadamente, enfrentar solo los hechos esenciales de la vida.”',
  },
  {
    id: 'rev-3',
    title: 'Creative Selection: Inside Apple’s Design Process',
    author: 'Ken Kocienda',
    year: '2018',
    rating: 4,
    category: 'Diseño y Tecnología',
    takeaway:
      'Los grandes productos nacen de prototipos pequeños, iterados con oficio artesanal y probados en demos reales.',
    sprite: 'parkBench',
    reviewParagraphs: [
      'Ken Kocienda relata desde adentro cómo se construyeron el navegador Safari y el teclado original del iPhone. Lejos de los mitos grandilocuentes, muestra el trabajo paciente de programar demos tangibles, compararlas en equipo y pulir cada interacción.',
      'Es una lectura imprescindible para quienes disfrutan combinar ingeniería de software rigurosa con sensibilidad estética y cuidado por el detalle humano.',
    ],
    favoriteQuote:
      '“La intersección entre tecnología y artes liberales no es un eslogan: es el hábito diario de preguntarse qué sentirá la persona al tocar la pantalla.”',
  },
  {
    id: 'rev-4',
    title: 'La vida secreta de los árboles',
    author: 'Peter Wohlleben',
    year: '2015',
    rating: 5,
    category: 'Naturaleza y Ensayo',
    takeaway:
      'Un bosque es una red cooperativa subterránea donde los árboles ancianos nutren y avisan a los más jóvenes.',
    sprite: 'macBird',
    reviewParagraphs: [
      'Después de terminar este libro es imposible volver a caminar por un parque urbano mirando los árboles como simples adornos aislados. Wohlleben explica con rigor y asombro cómo las raíces y los hongos micorrícicos forman una auténtica red de comunicación.',
      'Ideal para acompañar paseos de fin de semana y aprender a distinguir cómo responden los árboles al viento, la lluvia y las aves que anidan en sus ramas.',
    ],
    favoriteQuote:
      '“En un bosque intacto, cada árbol está conectado con sus vecinos a través de una red subterránea que comparte agua, nutrientes y señales de alerta.”',
  },
];

export const INITIAL_VIDEOS: VideoEpisodeItem[] = [
  {
    id: 'vid-1',
    episodeNumber: 'EP. 14',
    title: 'Caminata dominical, cantos de aves y tres libros para leer en banca',
    duration: '08:42',
    date: 'Domingo pasado',
    topic: 'Paseos y Parques',
    summary:
      'Recorrido matutino por el sendero norte grabando sonido ambiente real, reseña en video de Walden y notas sobre lectura sin teléfono.',
    sprite: 'parkTree',
    chapters: [
      { time: '00:00', label: 'Amanecer en el sendero de los fresnos' },
      { time: '02:15', label: 'Por qué elegir bancas orientadas al este' },
      { time: '05:10', label: 'Notas subrayadas en Walden de Thoreau' },
      { time: '07:30', label: 'Cierre con café y paisaje sonoro del parque' },
    ],
    transcriptNote:
      'Grabado a 24 cuadros por segundo con micrófono estéreo de bolsillo. Incluye pistas de brisa suave y mirlos al final del sendero.',
  },
  {
    id: 'vid-2',
    episodeNumber: 'EP. 13',
    title: 'Cómo diseñamos el motor de tapete pixelado 16×16 en HTML5 Canvas',
    duration: '11:18',
    date: 'Hace 2 semanas',
    topic: 'Bitácora Macintosh',
    summary:
      'Explicación visual de nuestro algoritmo hash determinista para dibujar un mosaico infinito de perros, gatos y árboles a 60 FPS.',
    sprite: 'macAI',
    chapters: [
      { time: '00:00', label: 'La estética 1-bit de Susan Kare y System 7' },
      { time: '03:20', label: 'Matrices de 16×16 y tramas de dithering' },
      { time: '06:45', label: 'Rueda de color HSL con contraste automático' },
      { time: '09:50', label: 'Pruebas en pantallas Retina y modo oscuro' },
    ],
    transcriptNote:
      'Cápsula técnica con demostración en vivo del panel de personalización que ahora puedes probar directamente en la sección Home.',
  },
  {
    id: 'vid-3',
    episodeNumber: 'EP. 12',
    title: 'Tarde de lluvia: subrayando a Don Norman con compañía felina',
    duration: '06:55',
    date: 'Hace 3 semanas',
    topic: 'Lecturas en Banca',
    summary:
      'Un episodio grabado junto a la ventana mientras llueve: cómo organizar citas y apuntes de libros de diseño en libretas de bolsillo.',
    sprite: 'macCat',
    chapters: [
      { time: '00:00', label: 'Lluvia en el cristal y preparación de té' },
      { time: '01:40', label: 'Mi sistema de fichas para guardar quotes' },
      { time: '04:12', label: 'Tres ideas clave de The Design of Everyday Things' },
    ],
    transcriptNote:
      'Todas las frases mencionadas en este episodio están disponibles para copiar con un clic en la sección Quotes del blog.',
  },
  {
    id: 'vid-4',
    episodeNumber: 'TRAILER',
    title: 'Trailer de bienvenida a ANTENA.OS — Un jardín digital en 1-bit',
    duration: '02:30',
    date: 'Archivo destacado',
    topic: 'Bitácora Macintosh',
    summary:
      'Presentación breve del proyecto: por qué construimos un blog personal inspirado en los computadores Macintosh de los años 80 y los paseos al aire libre.',
    sprite: 'macDog',
    chapters: [
      { time: '00:00', label: 'Bienvenida al escritorio ANTENA.OS' },
      { time: '00:55', label: 'Recorrido por las 5 secciones del blog' },
      { time: '01:45', label: 'Cómo funciona tu espacio temporal en el navegador' },
    ],
    transcriptNote:
      'Resumen audiovisual pensado para nuevos visitantes que acaban de personalizar su paleta de colores en el estudio Home.',
  },
];

export const INITIAL_CURATED_QUOTES: CuratedQuoteItem[] = [
  {
    id: 'q-1',
    text: '“La simplicidad es la máxima sofisticación.”',
    author: 'Leonardo da Vinci',
    source: 'Cuadernos de notas',
    theme: 'Simplicidad y Diseño',
    isFeatured: true,
  },
  {
    id: 'q-2',
    text: '“El buen diseño es tan poco diseño como sea posible: menos, pero con mejor ejecución.”',
    author: 'Dieter Rams',
    source: 'Diez principios del buen diseño',
    theme: 'Simplicidad y Diseño',
  },
  {
    id: 'q-3',
    text: '“En cada paseo con la naturaleza uno recibe mucho más de lo que busca.”',
    author: 'John Muir',
    source: 'Apuntes de montaña (1911)',
    theme: 'Naturaleza y Caminatas',
  },
  {
    id: 'q-4',
    text: '“Hasta que uno no ha amado a un animal, una parte del alma permanece dormida.”',
    author: 'Anatole France',
    source: 'Crónicas y ensayos',
    theme: 'Animales y Vida',
  },
  {
    id: 'q-5',
    text: '“Todos los grandes pensamientos se conciben mientras caminamos al aire libre.”',
    author: 'Friedrich Nietzsche',
    source: 'El crepúsculo de los ídolos',
    theme: 'Naturaleza y Caminatas',
  },
  {
    id: 'q-6',
    text: '“Leer un buen libro en silencio es conversar con las mentes más nobles de otros siglos.”',
    author: 'René Descartes',
    source: 'Discurso del método',
    theme: 'Lectura y Calma',
  },
];

export const INITIAL_SCRATCHPAD_ITEMS: ScratchpadItem[] = [
  {
    id: 'sp-1',
    category: 'Ideas relámpago',
    text: 'Probar una paleta verde bosque con luminosidad al 78% para leer artículos largos de noche.',
    completed: false,
    createdAt: 'Hoy',
  },
  {
    id: 'sp-2',
    category: 'Libros a leer',
    text: 'El arte de caminar — Henry David Thoreau',
    completed: false,
    createdAt: 'Guardado',
  },
  {
    id: 'sp-3',
    category: 'Series por ver',
    text: 'Halt and Catch Fire (Temporada 1 - la era de las computadoras personales)',
    completed: false,
    createdAt: 'Guardado',
  },
  {
    id: 'sp-4',
    category: 'Películas por ver',
    text: 'Perfect Days (Wim Wenders, 2023)',
    completed: true,
    createdAt: 'Completado',
  },
  {
    id: 'sp-5',
    category: 'Recetas por cocinar',
    text: 'Tostadas de pan de masa madre con higos, ricotta y miel para llevar de picnic',
    completed: false,
    createdAt: 'Guardado',
  },
  {
    id: 'sp-6',
    category: 'Cosas por hacer',
    text: 'Caminar 45 minutos por el parque este domingo sin auriculares',
    completed: false,
    createdAt: 'Guardado',
  },
];

export function formatScratchpadAsPlainText(
  items: ScratchpadItem[],
  nickname?: string
): string {
  const header = nickname
    ? `=== MI ESPACIO TEMPORAL (${nickname}) — ANTENA.OS ===`
    : '=== MI ESPACIO TEMPORAL — ANTENA.OS ===';

  const groupedLines: string[] = [header, ''];
  for (const meta of SCRATCHPAD_CATEGORIES) {
    const catItems = items.filter((item) => item.category === meta.category);
    if (catItems.length === 0) continue;
    groupedLines.push(`[${meta.category.toUpperCase()}]`);
    for (const item of catItems) {
      groupedLines.push(`${item.completed ? '[x]' : '[ ]'} ${item.text}`);
    }
    groupedLines.push('');
  }

  return groupedLines.join('\n').trim();
}
