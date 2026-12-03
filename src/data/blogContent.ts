import { MainSpriteKey } from './sprites';

export type SectionKey =
  | 'home'
  | 'apuntes'
  | 'resenas'
  | 'videos'
  | 'podcast'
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
    badge: 'Archivo Vivo y Ensayos',
  },
  resenas: {
    key: 'resenas',
    label: 'Libros',
    shortLabel: 'Libros',
    windowTitle: 'Libros_Resenas.db',
    subtitle: 'Aquí las reseñas de los libros que nos han gustado',
    sprite: 'macCat',
    badge: 'Biblioteca comentada',
  },
  videos: {
    key: 'videos',
    label: 'Videos',
    shortLabel: 'Videos',
    windowTitle: 'QuickTime_Videos.mov',
    subtitle: 'Aquí nuestra versión en video de nuestros apuntes',
    sprite: 'macBird',
    badge: 'Videoblog y cápsulas',
  },
  podcast: {
    key: 'podcast',
    label: 'Podcast',
    shortLabel: 'Podcast',
    windowTitle: 'Antena_Podcast.snd',
    subtitle: 'Episodios, conversaciones y cápsulas de audio de antena',
    sprite: 'macAI',
    badge: 'Audio y Conversaciones',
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
    label: 'Temporal',
    shortLabel: 'Temporal',
    windowTitle: 'Temporal.mem',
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
  'podcast',
  'quotes',
  'espacio',
];

export type ArticleCategory =
  | 'Reflexiones'
  | 'Tecnología'
  | 'Cultura'
  | 'Bitácora'
  | 'Relatos';

export const ARTICLE_CATEGORIES: ('Todos' | ArticleCategory)[] = [
  'Todos',
  'Reflexiones',
  'Tecnología',
  'Cultura',
  'Bitácora',
  'Relatos',
];

export type ReadingTimeFilter = 'all' | 'fast' | 'coffee' | 'deep';

export type ArticleSortMode = 'discovery' | 'shortest' | 'recent';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: ArticleCategory;
  tags: string[];
  readingMinutes: number;
  readingTime: string;
  originalDateLabel: string;
  originalYear: number;
  isEvergreen: boolean;
  isFeaturedNew?: boolean;
  evergreenBadge?: 'Perenne' | 'Archivo vivo';
  sprite: MainSpriteKey;
}

export type BookReviewCategory =
  | 'Ficción'
  | 'No Ficción'
  | 'Ensayo'
  | 'Clásicos';

export const BOOK_REVIEW_CATEGORIES: ('Todos' | BookReviewCategory)[] = [
  'Todos',
  'Ficción',
  'No Ficción',
  'Ensayo',
  'Clásicos',
];

export interface BookReviewItem {
  id: string;
  title: string;
  author: string;
  year: string;
  date: string;
  rating: number; // 1 to 5
  category: BookReviewCategory;
  excerpt: string;
  takeaway: string;
  sprite: MainSpriteKey;
  reviewParagraphs: string[];
  favoriteQuote: string;
  isNew?: boolean;
}

export interface VideoEpisodeItem {
  id: string;
  episodeNumber: string;
  channelCode?: string;
  title: string;
  duration: string;
  date: string;
  topic: 'Paseos y Parques' | 'Lecturas en Banca' | 'Bitácora Macintosh';
  summary: string;
  sprite: MainSpriteKey;
  embedUrl?: string;
  chapters: { time: string; label: string }[];
  transcriptNote: string;
  isNew?: boolean;
}

export interface CuratedQuoteItem {
  id: string;
  text: string;
  author: string;
  source: string;
  theme:
    | 'Simplicidad y Diseño'
    | 'Naturaleza y Caminatas'
    | 'Lectura y Calma'
    | 'Animales y Vida';
  isFeatured?: boolean;
  isNew?: boolean;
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

/**
 * 24 Timeless / Evergreen Spanish Articles (2008 - 2026)
 * Designed for serendipitous discovery via Fabuloso Fred 12-pad roulette and timeless filters.
 */
export const INITIAL_ARTICLES: ArticleItem[] = [
  {
    id: 'art-01',
    slug: 'elogio-interfaces-1-bit-pensar-mejor',
    title: 'Elogio de las interfaces de 1-bit: por qué menos colores nos ayudan a pensar mejor',
    excerpt:
      'Una reflexión sobre el contraste nítido del Macintosh System 7, la ausencia de notificaciones ruidosas y el placer de leer sin distracciones visuales.',
    category: 'Tecnología',
    tags: ['Macintosh', 'Diseño 1-Bit', 'Atención'],
    readingMinutes: 4,
    readingTime: '4 min lectura',
    originalDateLabel: 'Escrito en diciembre 2026 · Recién salido del horno',
    originalYear: 2026,
    isEvergreen: true,
    isFeaturedNew: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macAI',
    content: [
      'Cuando encendíamos un Macintosh clásico a finales de los años ochenta, la pantalla no competía por nuestra dopamina con degradados infinitos ni burbujas flotantes. Había tinta oscura, papel luminoso y bordes de dos píxeles que delimitaban con honestidad dónde empezaba y dónde terminaba cada ventana.',
      'Esa restricción técnica produjo una claridad editorial difícil de encontrar hoy. Al limitar la paleta a un solo matiz y sus tramas de puntos (dithering), la jerarquía dependía por completo de la tipografía, la proporción y el ritmo espacial.',
      'En ANTENA.OS retomamos esa filosofía: permitir que cada visitante elija el tinte exacto de su escritorio —desde el gris cálido original hasta un verde salvia o un modo nocturno profundo— para que la lectura vuelva a sentirse como abrir un cuaderno propio en una banca tranquila.',
    ],
  },
  {
    id: 'art-02',
    slug: 'bitacora-de-bancas-parques-para-leer',
    title: 'Bitácora de bancas: tres parques arbolados para leer toda una mañana de domingo',
    excerpt:
      'Recorrido por senderos con sombra, café en termo y las mejores esquinas donde el ruido de la ciudad cede ante el canto de los pájaros.',
    category: 'Bitácora',
    tags: ['Parques', 'Lectura', 'Domingo'],
    readingMinutes: 5,
    readingTime: '5 min lectura',
    originalDateLabel: 'Escrito en mayo 2019 · Edición vigente',
    originalYear: 2019,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkBench',
    content: [
      'No todas las bancas de parque fueron diseñadas para la lectura prolongada. Las mejores comparten tres cualidades invisibles a primera vista: respaldo ligeramente inclinado, la copa de un árbol caducifolio que filtre el sol del mediodía y cierta distancia respecto a las avenidas principales.',
      'Durante varias primaveras llevé un pequeño mapa en papel para registrar a qué hora cantan más las aves y dónde corren libremente los perros sin interrumpir el silencio de quienes leen.',
      'El resultado es una invitación a caminar sin prisa: elegir un solo capítulo difícil, dejar el teléfono en modo avión y permitir que el ritmo del parque marque las pausas entre párrafo y párrafo.',
    ],
  },
  {
    id: 'art-03',
    slug: 'cuadernos-de-bolsillo-memoria-externa',
    title: 'El cuaderno de bolsillo como memoria externa que nunca se queda sin batería',
    excerpt:
      'Por qué anotar ideas a mano mientras caminamos captura conexiones que ningún teclado predictivo logra conservar.',
    category: 'Reflexiones',
    tags: ['Escritura', 'Papel', 'Hábitos'],
    readingMinutes: 3,
    readingTime: '3 min lectura',
    originalDateLabel: 'Escrito en mayo 2008 · Edición vigente',
    originalYear: 2008,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkTree',
    content: [
      'Un cuaderno de bolsillo cabe en la chamarra junto a las llaves y no exige actualizaciones de firmware. Cuando surge una frase a mitad de una caminata, el gesto físico de detenerse en la acera y trazar letras imperfectas fija el pensamiento en la memoria espacial.',
      'Años después, al hojear esas páginas, la caligrafía nos revela si íbamos con prisa bajo la lluvia o sentados al sol en una banca. Esa textura temporal jamás aparece en una nota sincronizada en la nube.',
      'Conservar cuadernos desde 2008 me enseñó que las mejores ideas rara vez nacen frente a un monitor; nacen en tránsito y sólo piden papel disponible.',
    ],
  },
  {
    id: 'art-04',
    slug: 'jardines-digitales-frente-al-rio-infinito',
    title: 'Jardines digitales frente al río infinito de las redes sociales',
    excerpt:
      'Cómo cultivar un rincón personal en la web donde los textos maduran con los años en lugar de caducar en veinticuatro horas.',
    category: 'Tecnología',
    tags: ['Web Independiente', 'Jardín Digital', 'Archivos'],
    readingMinutes: 6,
    readingTime: '6 min lectura',
    originalDateLabel: 'Escrito en octubre 2021 · Edición vigente',
    originalYear: 2021,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'parkTree',
    content: [
      'El formato de línea de tiempo estrictamente cronológica nos acostumbró a enterrar textos valiosos bajo una montaña de novedades efímeras. Lo que escribimos hace diez años queda oculto en carpetas por año que nadie vuelve a abrir.',
      'Un jardín digital propone exactamente lo contrario: tratar cada apunte como una planta perenne que convive en igualdad de condiciones con las recién llegadas.',
      'Por eso diseñamos este archivo sin fechas caducas en portada: para que un ensayo de 2009 y otro de esta semana dialoguen por afinidad temática o por el azar de una ruleta.',
    ],
  },
  {
    id: 'art-05',
    slug: 'pasear-con-perros-y-gatos-atencion-plena',
    title: 'Pasear con perros y gatos: lo que las mascotas nos enseñan sobre la atención plena',
    excerpt:
      'Observaciones cotidianas sobre cómo un perro que olfatea cada árbol o un gato al sol redefinen nuestra prisa diaria.',
    category: 'Bitácora',
    tags: ['Mascotas', 'Caminatas', 'Calma'],
    readingMinutes: 3,
    readingTime: '3 min lectura',
    originalDateLabel: 'Escrito en agosto 2014 · Edición vigente',
    originalYear: 2014,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macDog',
    content: [
      'Salir a caminar con un perro cambia inmediatamente la velocidad del paseo. Lo que para nosotros es una recta de cuatrocientos metros hacia la panadería, para ellos es un archivo riquísimo de historias escritas al pie de cada árbol.',
      'En casa, los gatos ejercen la lección complementaria: encontrar el único rectángulo de sol sobre la alfombra y habitarlo sin culpa durante dos horas seguidas.',
      'Por eso poblamos el tapete de fondo con sus siluetas de 16×16 píxeles: como recordatorio constante de que la curiosidad y el descanso son igual de importantes que cualquier lista de tareas.',
    ],
  },
  {
    id: 'art-06',
    slug: 'el-misterio-del-fabuloso-fred-1980',
    title: 'Memoria luminosa de Fabuloso Fred: doce botones de colores en la mesa familiar',
    excerpt:
      'Un viaje a los juegos electrónicos de bolsillo de los años ochenta, donde doce almohadillas y tonos cuadrados bastaban para hipnotizar una tarde.',
    category: 'Cultura',
    tags: ['Juegos Retro', 'Años 80', 'Memoria'],
    readingMinutes: 5,
    readingTime: '5 min lectura',
    originalDateLabel: 'Escrito en noviembre 2012 · Edición vigente',
    originalYear: 2012,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macAI',
    content: [
      'Antes de las pantallas táctiles de alta definición, la magia electrónica cabía en una botonera de tres por cuatro. El Fabuloso Fred —diseñado originalmente por Gunpei Yokoi a finales de los setenta— combinaba doce botones cuadrados con síntesis de sonido elemental.',
      'Cada botón tenía su propia nota musical y su propio destello. Seguir la secuencia o dejar que la ruleta eligiera al azar convertía un circuito diminuto en un ritual compartido alrededor de la mesa.',
      'Integrar un homenaje a Fabuloso Fred en esta sección de Apuntes es nuestra forma de devolverle a la lectura web ese placer táctil de pulsar un botón físico y dejar que el azar elija nuestra próxima historia.',
    ],
  },
  {
    id: 'art-07',
    slug: 'relato-el-relojero-de-la-galeria-sur',
    title: 'El relojero de la galería sur que sólo reparaba despertadores antiguos',
    excerpt:
      'Un relato breve sobre un taller diminuto escondido detrás de una librería de viejo donde el tiempo sonaba a cuerda manual.',
    category: 'Relatos',
    tags: ['Ficción Breve', 'Oficios', 'Ciudad'],
    readingMinutes: 7,
    readingTime: '7 min lectura',
    originalDateLabel: 'Escrito en marzo 2011 · Edición vigente',
    originalYear: 2011,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkBench',
    content: [
      'Al fondo del pasaje San Martín, donde el olor a papel húmedo de las librerías de viejo se mezclaba con el café recién molido, don Anselmo abría su cortina metálica exactamente a las nueve y cuarto.',
      'En su mostrador había un letrero pintado a mano: «No se cambian pilas de cuarzo. Sólo mecanismos con escape de áncora y campana de bronce». Quienes llevaban un reloj heredado sabían que la reparación podía tardar tres días o tres semanas, según el humor de los resortes.',
      'Una tarde de lluvia me permitió mirar por su lupa de joyero. Dentro del calibre suizo de 1954 cada engranaje parecía una pequeña plaza vista desde el aire, recordándonos que medir el tiempo era antes un arte mecánico y no una cifra parpadeando en la esquina de una pantalla.',
    ],
  },
  {
    id: 'art-08',
    slug: 'susan-kare-y-la-poesia-de-la-cuadricula',
    title: 'Susan Kare y la poesía de decirlo todo en una cuadrícula de 16×16 píxeles',
    excerpt:
      'Cómo un cuaderno cuadriculado y un marcador negro dieron vida al lenguaje visual más humano de la historia de la computación.',
    category: 'Cultura',
    tags: ['Susan Kare', 'Pixel Art', 'Historia Mac'],
    readingMinutes: 6,
    readingTime: '6 min lectura',
    originalDateLabel: 'Escrito en febrero 2016 · Edición vigente',
    originalYear: 2016,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macCat',
    content: [
      'Cuando Susan Kare comenzó a dibujar los primeros íconos del Macintosh original, no utilizó software vectorial complejo: compró un cuaderno de hojas cuadriculadas en una papelería y coloreó cuadro por cuadro con plumón.',
      'Su genialidad consistió en entender que dieciséis por dieciséis píxeles no permiten el realismo fotográfico, pero sí permiten el símbolo poético: un perro que parece a punto de saltar, un reloj de pulsera, un lápiz inclinado o una sonrisa de bienvenida.',
      'Cada sprite que flota en el fondo de este blog rinde tributo a esa escuela de economía visual donde cada punto negro tiene una razón de ser.',
    ],
  },
  {
    id: 'art-09',
    slug: 'geografia-sonora-de-la-lluvia-en-ventanas',
    title: 'Geografía sonora de la lluvia: por qué leemos mejor cuando el agua golpea el cristal',
    excerpt:
      'Un apunte rápido sobre el ruido rosa natural de los días nublados y cómo transforma cualquier habitación en gabinete de lectura.',
    category: 'Reflexiones',
    tags: ['Lluvia', 'Sonido', 'Lectura'],
    readingMinutes: 2,
    readingTime: '2 min lectura',
    originalDateLabel: 'Escrito en septiembre 2010 · Edición vigente',
    originalYear: 2010,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macBird',
    content: [
      'La lluvia ligera sobre una ventana actúa como una manta acústica que suaviza las aristas del mundo exterior. Los motores lejanos y las conversaciones de la calle se funden en un murmullo continuo.',
      'En ese abrigo sonoro, la voz interior de la lectura cobra una nitidez extraordinaria. Basta abrir un libro pendiente para sentir que nadie nos reclama afuera.',
    ],
  },
  {
    id: 'art-10',
    slug: 'arquitectura-de-archivos-planos-texto-puro',
    title: 'La longevidad del texto plano: escribir hoy para poder abrir el archivo dentro de treinta años',
    excerpt:
      'Frente a formatos propietarios que desaparecen con cada década, los archivos .txt y .md siguen siendo la piedra rosetta personal.',
    category: 'Tecnología',
    tags: ['Texto Plano', 'Markdown', 'Preservación'],
    readingMinutes: 5,
    readingTime: '5 min lectura',
    originalDateLabel: 'Escrito en julio 2015 · Edición vigente',
    originalYear: 2015,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macAI',
    content: [
      'Quien haya intentado abrir un documento guardado en un procesador de textos propietario de 1995 conoce la frustración de los caracteres corruptos y las licencias expiradas.',
      'En cambio, un archivo de texto plano escrito hace treinta años se abre en menos de un milisegundo en cualquier sistema operativo moderno. No depende de servidores externos ni de suscripciones mensuales.',
      'Escribir nuestros apuntes y listas personales en estructuras limpias y exportables es el acto más sencillo de soberanía digital que podemos practicar.',
    ],
  },
  {
    id: 'art-11',
    slug: 'relato-ultimo-tren-de-medianoche-a-la-costa',
    title: 'El pasajero del vagón cuatro que dibujaba mapas de ciudades imaginarias',
    excerpt:
      'Crónica nocturna de un viaje en tren lento donde un desconocido trazaba puertos, parques y tranvías que nunca existieron.',
    category: 'Relatos',
    tags: ['Trenes', 'Cartografía', 'Ficción'],
    readingMinutes: 8,
    readingTime: '8 min lectura',
    originalDateLabel: 'Escrito en enero 2013 · Edición vigente',
    originalYear: 2013,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'pawPrints',
    content: [
      'El tren regional de las once y cuarenta avanzaba tan despacio entre los eucaliptos que uno podía contar las luces de las granjas sin perder la cuenta. En el asiento frente al mío, un hombre de abrigo gris desplegó una lámina de papel marquilla y una regla metálica.',
      'Durante dos horas dibujó con estilógrafo la planta completa de una ciudad costera: un parque central con siete estanques, una línea de tranvía que bordeaba los acantilados y barrios cuyos nombres escribía en letra diminuta.',
      'Antes de bajar en la penúltima estación me dejó mirar de cerca el plano. «Cuando uno se cansa de las ciudades reales —me dijo guardando el estilógrafo—, conviene fundar una donde todas las calles terminen en un bosque o en el mar».',
    ],
  },
  {
    id: 'art-12',
    slug: 'manual-para-observar-pajaros-sin-binoculares',
    title: 'Pequeño manual para reconocer aves urbanas sin necesidad de binoculares',
    excerpt:
      'Aprender a distinguir por el vuelo y el canto a los visitantes habituales de las ramas altas del parque.',
    category: 'Bitácora',
    tags: ['Aves', 'Observación', 'Naturaleza'],
    readingMinutes: 4,
    readingTime: '4 min lectura',
    originalDateLabel: 'Escrito en abril 2017 · Edición vigente',
    originalYear: 2017,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macBird',
    content: [
      'Creemos que para observar aves hace falta equipo óptico costoso y madrugadas en reservas lejanas, pero los árboles de cualquier plaza de barrio albergan una coreografía diaria fascinante.',
      'El secreto está en mirar primero la silueta y el ritmo del salto en la rama, y sólo después prestar oído a las tres o cuatro notas que cada especie repite al amanecer.',
      'En pocas semanas el paseo matutino cambia por completo: los árboles dejan de ser un decorado verde uniforme y se convierten en un vecindario con nombres propios.',
    ],
  },
  {
    id: 'art-13',
    slug: 'la-belleza-del-tramado-dithering-blanco-y-negro',
    title: 'El arte del dithering: cómo engañar al ojo humano usando sólo puntos blancos y negros',
    excerpt:
      'Del algoritmo de Bill Atkinson a los grabados clásicos: la ilusión de sombras suaves creada con pura geometría binaria.',
    category: 'Tecnología',
    tags: ['Gráficos', 'Algoritmos', 'Atkinson'],
    readingMinutes: 7,
    readingTime: '7 min lectura',
    originalDateLabel: 'Escrito en junio 2018 · Edición vigente',
    originalYear: 2018,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macAI',
    content: [
      'En una pantalla de un solo bit por píxel no existe el color gris: cada celda está encendida o apagada. Sin embargo, al alternar tableros de ajedrez, cruces diminutas y diagonales espaciadas, nuestra retina mezcla los puntos y percibe texturas aterciopeladas.',
      'El algoritmo de difusión de error desarrollado por Bill Atkinson para el primer Macintosh lograba conservar los contornos nítidos mientras sugería volumen con una elegancia cercana al grabado en madera.',
      'Por eso las celdas vacías de nuestro tapete de fondo utilizan tres patrones clásicos de tramado: dan aire visual sin caer jamás en la monotonía de un plano liso.',
    ],
  },
  {
    id: 'art-14',
    slug: 'cafeteras-italianas-y-el-ritual-de-las-siete',
    title: 'La física humilde de la cafetera italiana y los cinco minutos que ordenan la mañana',
    excerpt:
      'Un elogio del gorgoteo metálico de la Moka octogonal frente a la prisa de las cápsulas instantáneas.',
    category: 'Cultura',
    tags: ['Café', 'Diseño Industrial', 'Mañanas'],
    readingMinutes: 3,
    readingTime: '3 min lectura',
    originalDateLabel: 'Escrito en noviembre 2009 · Edición vigente',
    originalYear: 2009,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkBench',
    content: [
      'Diseñada por Alfonso Bialetti en 1933, la cafetera octogonal de aluminio es uno de esos raros objetos cotidianos cuya forma permanece intacta casi un siglo después.',
      'Llenar la base hasta la válvula de bronce, nivelar el café molido sin prensarlo y esperar a fuego bajo ese primer murmullo de vapor nos obliga a regalarle cinco minutos de quietud al inicio del día.',
    ],
  },
  {
    id: 'art-15',
    slug: 'bibliotecas-personales-y-libros-no-leidos',
    title: 'La antibiblioteca: por qué los libros que aún no hemos leído son los más valiosos del estante',
    excerpt:
      'Lejos de ser una deuda pendiente, una fila de libros por abrir es un mapa vivo de nuestra curiosidad futura.',
    category: 'Reflexiones',
    tags: ['Libros', 'Curiosidad', 'Biblioteca'],
    readingMinutes: 4,
    readingTime: '4 min lectura',
    originalDateLabel: 'Escrito en agosto 2020 · Edición vigente',
    originalYear: 2020,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macCat',
    content: [
      'A menudo miramos la pila de libros pendientes junto a la cama con una punzada de culpa, como si la lectura fuera una carrera de velocidad que debiéramos saldar antes de fin de año.',
      'Pero como recordaba Umberto Eco, una biblioteca cuyos volúmenes ya hemos leído de principio a fin deja de sorprendernos. Los libros aún cerrados nos mantienen humildes y listos para el día exacto en que una pregunta nos lleve hasta su lomo.',
    ],
  },
  {
    id: 'art-16',
    slug: 'tipografias-monoespaciadas-para-escribir-sin-prisa',
    title: 'Por qué las tipografías monoespaciadas invitan a revisar cada frase con oficio de artesano',
    excerpt:
      'Cuando cada letra ocupa exactamente el mismo ancho en pantalla, el ritmo de la prosa se vuelve visible como una partitura.',
    category: 'Cultura',
    tags: ['Tipografía', 'Monoespaciado', 'Edición'],
    readingMinutes: 5,
    readingTime: '5 min lectura',
    originalDateLabel: 'Escrito en marzo 2022 · Edición vigente',
    originalYear: 2022,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macAI',
    content: [
      'En una fuente monoespaciada como IBM Plex Mono, una letra «i» recibe el mismo espacio vital que una «m» y cada signo de puntuación respira con claridad.',
      'Ese compás regular hereda la cadencia de las máquinas de escribir mecánicas pero añade la limpieza de las pantallas actuales: nos ayuda a detectar frases demasiado largas y convierte el borrador en un banco de carpintero ordenado.',
    ],
  },
  {
    id: 'art-17',
    slug: 'caminar-sin-destino-fijo-deriva-urbana',
    title: 'Pequeño elogio de doblar por la calle equivocada: la deriva como método creativo',
    excerpt:
      'Qué ocurre cuando guardamos el GPS durante una hora y dejamos que la sombra de los árboles decida el itinerario.',
    category: 'Reflexiones',
    tags: ['Caminatas', 'Ciudad', 'Serendipia'],
    readingMinutes: 3,
    readingTime: '3 min lectura',
    originalDateLabel: 'Escrito en octubre 2013 · Edición vigente',
    originalYear: 2013,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'pawPrints',
    content: [
      'La optimización de rutas nos lleva siempre por las mismas tres avenidas eficientes, ahorrándonos cuatro minutos a cambio de borrar toda sorpresa del trayecto.',
      'Basta elegir una esquina desconocida y caminar por la acera donde den más sombra los fresnos para redescubrir fachadas, jardines interiores y silencios a diez minutos de nuestra propia puerta.',
    ],
  },
  {
    id: 'art-18',
    slug: 'sonidos-sintetizados-web-audio-sin-archivos',
    title: 'Música de bolsillo en el navegador: generar paisajes sonoros con osciladores puros',
    excerpt:
      'Cómo unas pocas líneas de código matemático recrean brisa, lluvia o los pitidos de una consola de 1982 sin descargar un solo megabyte.',
    category: 'Tecnología',
    tags: ['Web Audio', 'Síntesis', 'Retro'],
    readingMinutes: 6,
    readingTime: '6 min lectura',
    originalDateLabel: 'Escrito enabril 2024 · Edición vigente',
    originalYear: 2024,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macBird',
    content: [
      'El estándar Web Audio API esconde un estudio de síntesis modular completo dentro de cualquier navegador moderno. Con un generador de onda cuadrada o triangular y una envolvente de ganancia podemos producir timbres cálidos al instante.',
      'Así funcionan los sonidos opcionales de nuestra ruleta Fabuloso Fred: cada uno de los doce botones calcula su frecuencia en tiempo real, manteniendo la aplicación ligera, instantánea y fiel al espíritu de los microcomputadores clásicos.',
    ],
  },
  {
    id: 'art-19',
    slug: 'relato-la-estacion-meteorologica-del-cerro',
    title: 'La estación meteorológica abandonada donde alguien seguía anotando las nubes',
    excerpt:
      'Un relato sobre una caseta de madera blanca en lo alto del parque y el cuaderno anónimo que registraba el color del cielo cada tarde.',
    category: 'Relatos',
    tags: ['Nubes', 'Misterio', 'Parque'],
    readingMinutes: 9,
    readingTime: '9 min lectura',
    originalDateLabel: 'Escrito en diciembre 2016 · Edición vigente',
    originalYear: 2016,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkTree',
    content: [
      'En la colina más alta del parque municipal todavía se conserva un abrigo meteorológico Stevenson de madera pintada de blanco con persianas inclinadas. Los instrumentos oficiales fueron retirados en los años noventa, pero la portezuela tenía un pasador de bronce sin candado.',
      'Un martes de otoño abrí la caseta por curiosidad. En lugar de barómetros encontré una libreta forrada en hule azul y un lápiz atado con cordel. Cada página tenía una fecha y una descripción minuciosa: «17:40 — Cúmulos color pan tostado sobre los álamos; viento suave del sudoeste con olor a tierra recién regada».',
      'Antes de cerrar la portezuela añadí mi propia línea de dos renglones. Volví tres meses después y comprobé que decenas de paseantes habían continuado la bitácora secreta del cielo.',
    ],
  },
  {
    id: 'art-20',
    slug: 'gatos-que-duermen-junto-al-teclado',
    title: 'Breve tratado sobre por qué los gatos prefieren dormir exactamente sobre el cuaderno abierto',
    excerpt:
      'Apuntes de escritorio sobre la compañía silenciosa de un gato que supervisa cada párrafo desde la esquina de la mesa.',
    category: 'Bitácora',
    tags: ['Gatos', 'Escritorio', 'Humor'],
    readingMinutes: 2,
    readingTime: '2 min lectura',
    originalDateLabel: 'Escrito en julio 2011 · Edición vigente',
    originalYear: 2011,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'macCat',
    content: [
      'No importa cuántos cojines mullidos existan en la habitación: si despliegas un cuaderno o un libro abierto sobre el escritorio, un gato encontrará en cuestión de segundos el centro geométrico de las páginas.',
      'Lejos de ser una interrupción, ese peso tibio sobre el margen izquierdo es el mejor editor literario: nos obliga a hacer una pausa, respirar hondo y pensar dos veces antes de escribir la siguiente oración.',
    ],
  },
  {
    id: 'art-21',
    slug: 'el-arte-de-releer-en-distintas-estaciones',
    title: 'Por qué un mismo libro cambia por completo cuando lo releemos diez años después',
    excerpt:
      'Los márgenes subrayados en otra época nos permiten conversar con la persona que fuimos y descubrir lo que antes pasamos por alto.',
    category: 'Reflexiones',
    tags: ['Relectura', 'Tiempo', 'Memoria'],
    readingMinutes: 5,
    readingTime: '5 min lectura',
    originalDateLabel: 'Escrito en mayo 2023 · Edición vigente',
    originalYear: 2023,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkBench',
    content: [
      'Heráclito decía que nadie se baña dos veces en el mismo río; tampoco nadie abre dos veces el mismo libro. El texto impreso permanece idéntico, pero quien pasa las páginas trae consigo otras caminatas, otras pérdidas y otras preguntas.',
      'Encontrar un subrayado nuestro a lápiz hecho hace una década es una de las formas más honestas de viajar en el tiempo.',
    ],
  },
  {
    id: 'art-22',
    slug: 'mapas-plegables-de-papel-y-orientacion',
    title: 'Nostalgia constructiva del mapa plegable de papel: ver el bosque entero de un vistazo',
    excerpt:
      'Lo que ganamos en visión periférica y sentido de proporción cuando desplegamos un plano completo sobre una mesa de madera.',
    category: 'Cultura',
    tags: ['Mapas', 'Orientación', 'Diseño'],
    readingMinutes: 4,
    readingTime: '4 min lectura',
    originalDateLabel: 'Escrito en septiembre 2015 · Edición vigente',
    originalYear: 2015,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkTree',
    content: [
      'Las pantallas pequeñas nos muestran siempre el mundo a través de una cerradura que se desplaza con nuestro punto azul, pero nos ocultan la relación entera entre el río, las colinas y los barrios lejanos.',
      'Desplegar un mapa impreso sobre la mesa —aunque luego cuesta doblarlo por sus pliegues originales— devuelve al instante el contexto espacial y despierta ganas de explorar.',
    ],
  },
  {
    id: 'art-23',
    slug: 'bitacora-de-otono-hojas-secas-y-viento',
    title: 'Inventario de otoño en el parque: cinco tonos de ocre y el sonido de pisar hojas secas',
    excerpt:
      'Crónica sensorial de noviembre cuando los senderos se cubren de hojas de fresno y el aire pide bufanda ligera.',
    category: 'Bitácora',
    tags: ['Otoño', 'Senderos', 'Crónica'],
    readingMinutes: 3,
    readingTime: '3 min lectura',
    originalDateLabel: 'Escrito en noviembre 2025 · Edición vigente',
    originalYear: 2025,
    isEvergreen: true,
    evergreenBadge: 'Archivo vivo',
    sprite: 'macDog',
    content: [
      'Hay una semana exacta a mediados de otoño en que la luz de las cinco de la tarde atraviesa las hojas amarillas de los fresnos como si el parque entero estuviera iluminado desde abajo.',
      'Es la mejor época del año para caminar con las manos en los bolsillos, escuchar el crujido seco bajo los zapatos y volver a casa a escribir un apunte breve antes de que anochezca.',
    ],
  },
  {
    id: 'art-24',
    slug: 'relato-la-imprenta-de-tipos-moviles-del-barrio',
    title: 'La pequeña imprenta de tipos de plomo donde las tarjetas olían a tinta fresca y linaza',
    excerpt:
      'Historia de una Minerva manual de pedal que seguía imprimiendo invitaciones y marcapáginas letra por letra.',
    category: 'Relatos',
    tags: ['Imprenta', 'Tipografía', 'Relato'],
    readingMinutes: 7,
    readingTime: '7 min lectura',
    originalDateLabel: 'Escrito en febrero 2018 · Edición vigente',
    originalYear: 2018,
    isEvergreen: true,
    evergreenBadge: 'Perenne',
    sprite: 'parkBench',
    content: [
      'Cada vez que pasaba frente a la ventana enrejada de la calle Comercio se escuchaba el compás rítmico del volante de hierro de una prensa Minerva accionada a pedal.',
      'Adentro, los cajetines de madera de nogal guardaban familias completas de Garamond y Bodoni en plomo. Componer un párrafo exigía elegir cada carácter al revés con el componedor metálico y ajustar los espacios con láminas de cobre.',
      'Ese relieve táctil sobre el papel algodón me enseñó que las palabras tienen peso físico y que vale la pena elegirlas con el mismo cuidado en nuestros cuadernos digitales.',
    ],
  },
];

export function matchesReadingTimeFilter(
  minutes: number,
  filter: ReadingTimeFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'fast') return minutes >= 2 && minutes <= 3;
  if (filter === 'coffee') return minutes >= 4 && minutes <= 6;
  if (filter === 'deep') return minutes >= 7;
  return true;
}

export function filterAndSortArticles(
  articles: ArticleItem[],
  options: {
    category: 'Todos' | ArticleCategory;
    readingTimeFilter: ReadingTimeFilter;
    searchQuery: string;
    sortMode: ArticleSortMode;
  }
): ArticleItem[] {
  const q = options.searchQuery.trim().toLowerCase();

  const filtered = articles.filter((art) => {
    if (options.category !== 'Todos' && art.category !== options.category) {
      return false;
    }
    if (!matchesReadingTimeFilter(art.readingMinutes, options.readingTimeFilter)) {
      return false;
    }
    if (!q) return true;
    return (
      art.title.toLowerCase().includes(q) ||
      art.excerpt.toLowerCase().includes(q) ||
      art.category.toLowerCase().includes(q) ||
      art.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  if (options.sortMode === 'shortest') {
    return [...filtered].sort((a, b) => a.readingMinutes - b.readingMinutes);
  }
  if (options.sortMode === 'recent') {
    return [...filtered].sort((a, b) => b.originalYear - a.originalYear);
  }
  // 'discovery': curated timeless serendipity order
  return filtered;
}

/**
 * Selects a 12-article batch for Fabuloso Fred from the 20+ article pool,
 * prioritizing unread articles first and shuffling deterministically or randomly.
 */
export function selectFabulosoFredBatch(
  articles: ArticleItem[],
  readIds: string[],
  seedOffset = 0
): ArticleItem[] {
  const readSet = new Set(readIds);
  const unread = articles.filter((a) => !readSet.has(a.id));
  const read = articles.filter((a) => readSet.has(a.id));

  const shuffleWithOffset = (list: ArticleItem[], offset: number): ArticleItem[] => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const n =
        Math.imul(i + 1, 374761393) + Math.imul(offset + 1984, 668265263);
      const pseudo = (((n ^ (n >>> 13)) >>> 0) % (i + 1));
      const tmp = copy[i];
      copy[i] = copy[pseudo];
      copy[pseudo] = tmp;
    }
    return copy;
  };

  const orderedPool = [
    ...shuffleWithOffset(unread, seedOffset),
    ...shuffleWithOffset(read, seedOffset + 37),
  ];

  return orderedPool.slice(0, 12);
}

/**
 * Suggests 2 related evergreen articles for the "Siguiente parada" reading modal footer.
 */
export function getRelatedArticles(
  current: ArticleItem,
  allArticles: ArticleItem[]
): ArticleItem[] {
  const sameCategory = allArticles.filter(
    (a) => a.id !== current.id && a.category === current.category
  );
  const others = allArticles.filter(
    (a) => a.id !== current.id && a.category !== current.category
  );
  return [...sameCategory, ...others].slice(0, 2);
}

export const INITIAL_BOOK_REVIEWS: BookReviewItem[] = [
  {
    id: 'rev-1',
    title: 'La utilidad de lo inútil',
    author: 'Nuccio Ordine',
    year: '2013',
    date: 'Reseñado en diciembre 2026',
    rating: 5,
    category: 'Ensayo',
    isNew: true,
    excerpt:
      'Un manifiesto luminoso en defensa de aquellos saberes, lecturas y paseos que no producen beneficio económico inmediato pero hacen más rica la vida humana.',
    takeaway:
      'Las disciplinas que el mercado considera "inútiles" —la literatura, la filosofía, la curiosidad sin prisa— son precisamente las que nos mantienen libres.',
    sprite: 'parkBench',
    reviewParagraphs: [
      'En una época obsesionada con medir cada minuto en términos de rendimiento y utilidad práctica, Nuccio Ordine reúne las voces de Platón, Montaigne, Cervantes, Calvino y García Márquez para recordarnos que los mejores frutos del espíritu nacen cuando dejamos de calcular ganancias.',
      'Leer este pequeño volumen en una banca o junto a la ventana funciona como un recordatorio urgente: cuidar nuestra biblioteca personal, subrayar por placer y conversar sin agenda no es perder el tiempo, sino habitarlo con dignidad.',
    ],
    favoriteQuote:
      '“Existen saberes que son un fin en sí mismos y que, precisamente por su naturaleza gratuita y desinteresada, pueden ejercer un papel fundamental en el cultivo del espíritu.”',
  },
  {
    id: 'rev-2',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    year: '1988 / Ed. Revisada',
    date: 'Reseñado en octubre 2024',
    rating: 5,
    category: 'No Ficción',
    excerpt:
      'El clásico indispensable sobre psicología de los objetos cotidianos: por qué algunas puertas, teteras e interfaces se entienden al instante y otras nos frustran.',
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
    id: 'rev-3',
    title: 'Walden, o la vida en los bosques',
    author: 'Henry David Thoreau',
    year: '1854',
    date: 'Reseñado en mayo 2019',
    rating: 5,
    category: 'Clásicos',
    excerpt:
      'Dos años, dos meses y dos días junto a la laguna de Walden: la bitácora fundacional sobre simplicidad voluntaria, atención al paisaje y autonomía mental.',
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
    id: 'rev-4',
    title: 'Ficciones',
    author: 'Jorge Luis Borges',
    year: '1944',
    date: 'Reseñado en agosto 2016',
    rating: 5,
    category: 'Ficción',
    excerpt:
      'Bibliotecas infinitas, loterías secretas, enciclopedias de planetas imaginarios y senderos que se bifurcan en obras maestras de relojería literaria.',
    takeaway:
      'Un cuento de diez páginas puede contener un universo entero con la precisión matemática de un plano arquitectónico.',
    sprite: 'macAI',
    reviewParagraphs: [
      'Cada relato de Ficciones parece el resumen perfecto de una novela de quinientas páginas que Borges decidió destilar hasta dejar únicamente su mecanismo esencial. "La biblioteca de Babel" y "El jardín de senderos que se bifurcan" anticiparon como ningún otro texto la sensibilidad de hipertextos y redes.',
      'Es uno de esos libros que nunca se terminan de leer: cada relectura en distintos años de la vida revela un adjetivo o una simetría que antes había pasado inadvertida.',
    ],
    favoriteQuote:
      '“El universo (que otros llaman la Biblioteca) se compone de un número indefinido, y tal vez infinito, de galerías hexagonales.”',
  },
  {
    id: 'rev-5',
    title: 'Creative Selection: Inside Apple’s Design Process',
    author: 'Ken Kocienda',
    year: '2018',
    date: 'Reseñado en noviembre 2022',
    rating: 4,
    category: 'No Ficción',
    excerpt:
      'Crónica en primera persona sobre cómo se programaron Safari y el teclado táctil original mediante demostraciones concretas e iteración artesanal.',
    takeaway:
      'Los grandes productos nacen de prototipos pequeños, iterados con oficio artesanal y probados en demos reales.',
    sprite: 'macAI',
    reviewParagraphs: [
      'Ken Kocienda relata desde adentro cómo se construyeron el navegador Safari y el teclado original del iPhone. Lejos de los mitos grandilocuentes, muestra el trabajo paciente de programar demos tangibles, compararlas en equipo y pulir cada interacción.',
      'Es una lectura imprescindible para quienes disfrutan combinar ingeniería de software rigurosa con sensibilidad estética y cuidado por el detalle humano.',
    ],
    favoriteQuote:
      '“La intersección entre tecnología y artes liberales no es un eslogan: es el hábito diario de preguntarse qué sentirá la persona al tocar la pantalla.”',
  },
  {
    id: 'rev-6',
    title: 'La vida secreta de los árboles',
    author: 'Peter Wohlleben',
    year: '2015',
    date: 'Reseñado en abril 2021',
    rating: 5,
    category: 'No Ficción',
    excerpt:
      'Un guardabosques revela cómo los árboles de un bosque se comunican, comparten nutrientes y cuidan a sus vecinos a través de redes subterráneas.',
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
  {
    id: 'rev-7',
    title: 'Las ciudades invisibles',
    author: 'Italo Calvino',
    year: '1972',
    date: 'Reseñado en marzo 2017',
    rating: 5,
    category: 'Ficción',
    excerpt:
      'Marco Polo describe a Kublai Kan cincuenta y cinco ciudades soñadas, tejidas de memoria, deseo, espejos, puentes colgantes y signos.',
    takeaway:
      'Toda ciudad que habitamos o recordamos es también un mapa interior de nuestra propia memoria.',
    sprite: 'parkBench',
    reviewParagraphs: [
      'Estructurado como una partida de ajedrez poética entre el emperador melancólico y el viajero veneciano, este libro de Calvino se puede abrir al azar en cualquier página como si fuera un gabinete de grabados antiguos.',
      'Cada ciudad breve —Zaira, Anastasia, Isaura, Bauci— dura apenas dos páginas, pero deja una imagen tan nítida que acompaña al lector durante semanas.',
    ],
    favoriteQuote:
      '“De una ciudad no disfrutas las siete o setenta y siete maravillas, sino la respuesta que da a una pregunta tuya.”',
  },
  {
    id: 'rev-8',
    title: 'Elogio de la sombra',
    author: 'Jun’ichirō Tanizaki',
    year: '1933',
    date: 'Reseñado en septiembre 2018',
    rating: 5,
    category: 'Ensayo',
    excerpt:
      'Un ensayo clásico sobre la estética japonesa de la penumbra, la pátina del tiempo en el papel, la madera, la cerámica y la luz tamizada.',
    takeaway:
      'La belleza no siempre reside en el brillo deslumbrante, sino en los matices serenos que aparecen cuando atenuamos el exceso de luz.',
    sprite: 'macCat',
    reviewParagraphs: [
      'Tanizaki observa cómo la arquitectura tradicional, las puertas de papel shōji y los cuencos de laca fueron concebidos para dialogar con la luz tenue de una vela y no con el resplandor implacable de los focos modernos.',
      'Trasladado a nuestro oficio digital, Elogio de la sombra enseña por qué las pantallas de tinta suave, los contrastes equilibrados y las texturas de 1-bit descansan la mirada.',
    ],
    favoriteQuote:
      '“Nosotros, los orientales, creamos belleza haciendo nacer sombras en lugares que en sí mismos son insignificantes.”',
  },
  {
    id: 'rev-9',
    title: 'Pedro Páramo',
    author: 'Juan Rulfo',
    year: '1955',
    date: 'Reseñado en noviembre 2014',
    rating: 5,
    category: 'Clásicos',
    excerpt:
      'El viaje de Juan Preciado a Comala en busca de su padre: una cumbre absoluta de la literatura en español donde los murmullos hablan desde las paredes.',
    takeaway:
      'Con apenas cien páginas de prosa despojada y exacta, Rulfo transformó para siempre la narrativa hispanoamericana.',
    sprite: 'pawPrints',
    reviewParagraphs: [
      'Rulfo podó cada frase de Pedro Páramo hasta que no quedó una sola palabra sobrante. El calor de Comala, el eco de los pasos sobre las piedras y las voces que brotan de la tierra forman una atmósfera hipnótica desde la primera línea.',
      'Es una lección magistral de economía verbal: cómo sugerir una tragedia entera mediante silencios, cortes precisos y el rumor del viento en los tejados.',
    ],
    favoriteQuote:
      '“Vine a Comala porque me dijeron que acá vivía mi padre, un tal Pedro Páramo.”',
  },
  {
    id: 'rev-10',
    title: 'Los ensayos (Selección)',
    author: 'Michel de Montaigne',
    year: '1580',
    date: 'Reseñado en enero 2015',
    rating: 5,
    category: 'Clásicos',
    excerpt:
      'El inventor del ensayo moderno conversa desde su torre rodeada de libros sobre la amistad, la distracción, los gatos, el sueño y el arte de dudar.',
    takeaway:
      'Escribir apuntes personales sin pretensión de dogma es la forma más honesta de conocerse a uno mismo.',
    sprite: 'macCat',
    reviewParagraphs: [
      'Cuatro siglos antes de que existieran los blogs personales, Montaigne se retiró a su biblioteca circular para anotar con humor y franqueza todo lo que pasaba por su mente mientras leía o paseaba.',
      'Su célebre pregunta al jugar con su gata —quién se entretiene más con quién— resume la calidez doméstica y curiosa que hace que sus páginas parezcan escritas ayer por un amigo cercano.',
    ],
    favoriteQuote:
      '“Cuando juego con mi gata, ¿quién sabe si ella no se divierte conmigo más de lo que yo me divierto con ella?”',
  },
  {
    id: 'rev-11',
    title: 'El arte de caminar',
    author: 'Henry David Thoreau',
    year: '1862',
    date: 'Reseñado en junio 2020',
    rating: 4,
    category: 'Ensayo',
    excerpt:
      'Una defensa apasionada de la caminata diaria de varias horas por senderos y praderas como condición indispensable para la salud del pensamiento.',
    takeaway:
      'Caminar de verdad exige dejar atrás las preocupaciones del oficio y entregarse por completo al paisaje que tenemos delante.',
    sprite: 'parkTree',
    reviewParagraphs: [
      'Para Thoreau, salir a caminar no es hacer ejercicio físico mientras seguimos rumiando pendientes de oficina, sino practicar el arte de ser un "caminante" presente en cada árbol, colina y cambio de luz.',
      'Un compañero inmejorable para llevar en el bolsillo durante una tarde libre por los senderos del parque.',
    ],
    favoriteQuote:
      '“Pienso que no podré conservar mi salud ni mi espíritu a menos que pase cuatro horas al día, por lo menos, deambulando por bosques, colinas y campos.”',
  },
  {
    id: 'rev-12',
    title: 'Seis propuestas para el próximo milenio',
    author: 'Italo Calvino',
    year: '1988',
    date: 'Reseñado en febrero 2023',
    rating: 5,
    category: 'Ensayo',
    excerpt:
      'Levedad, rapidez, exactitud, visibilidad y multiplicidad: cinco conferencias luminosas sobre las virtudes que tanto la literatura como el software deberían cultivar.',
    takeaway:
      'La levedad no es superficialidad: es planear sobre las cosas sin llevar piedras en el corazón ni pesadez en el estilo.',
    sprite: 'macBird',
    reviewParagraphs: [
      'Aunque Calvino escribió estas conferencias pensando en el futuro de la literatura, cada uno de sus cinco capítulos parece hablar directamente a quienes diseñan herramientas digitales y escriben en la web.',
      'Su defensa de la exactitud —un diseño de la obra bien definido y calculado, unido a imágenes nítidas y memorables— describe a la perfección la estética de 1-bit que inspira este jardín digital.',
    ],
    favoriteQuote:
      '“Tomad la vida con levedad, que la levedad no es superficialidad, sino planear sobre las cosas desde arriba.”',
  },
  {
    id: 'rev-13',
    title: 'Bartleby, el escribiente',
    author: 'Herman Melville',
    year: '1853',
    date: 'Reseñado en julio 2013',
    rating: 5,
    category: 'Clásicos',
    excerpt:
      'En una oficina gris de Wall Street, un copista silencioso desarma toda la maquinaria burocrática con una sola frase cortés: "Preferiría no hacerlo".',
    takeaway:
      'Una parábola inolvidable sobre la resistencia serena frente a la rutina mecánica y las oficinas sin ventanas.',
    sprite: 'parkBench',
    reviewParagraphs: [
      'Con un humor seco y una compasión profunda, Melville retrata el desconcierto de un abogado pragmático ante un empleado que decide, con absoluta cortesía, dejar de copiar legajos interminables.',
      'Leído hoy, Bartleby resuena como una fábula moderna sobre el agotamiento frente a las tareas repetitivas y la dignidad misteriosa del silencio.',
    ],
    favoriteQuote:
      '“Preferiría no hacerlo —respondió con una voz singularmente suave y firme.”',
  },
  {
    id: 'rev-14',
    title: 'El infinito en un junco',
    author: 'Irene Vallejo',
    year: '2019',
    date: 'Reseñado en diciembre 2021',
    rating: 5,
    category: 'No Ficción',
    excerpt:
      'La apasionante aventura de la invención de los libros en el mundo antiguo: del humo de Alejandría y los rollos de papiro a los copistas y librerías.',
    takeaway:
      'El libro —de papiro, pergamino, papel o píxeles— es la tecnología más resistente y hospitalaria que ha inventado la humanidad.',
    sprite: 'parkTree',
    reviewParagraphs: [
      'Irene Vallejo entrelaza la historia de la Biblioteca de Alejandría, los vendedores ambulantes de manuscritos en Grecia y Roma y las mujeres lectoras con recuerdos personales y guiños al cine y la literatura contemporánea.',
      'Es un ensayo que se lee con el pulso de una novela de aventuras y despierta ganas inmediatas de ordenar los estantes de casa y abrir un clásico olvidado.',
    ],
    favoriteQuote:
      '“Somos los únicos animales que fabulan para ahuyentar la oscuridad, y los libros son nuestra memoria portátil.”',
  },
  {
    id: 'rev-15',
    title: 'Crónicas marcianas',
    author: 'Ray Bradbury',
    year: '1950',
    date: 'Reseñado en octubre 2012',
    rating: 5,
    category: 'Ficción',
    excerpt:
      'Relatos poéticos y melancólicos sobre la llegada de los seres humanos a un Marte de canales antiguos, pueblos silenciosos y atardeceres violetas.',
    takeaway:
      'La mejor ciencia ficción no trata sobre cohetes ni tuercas, sino sobre la nostalgia, la memoria y la fragilidad humana.',
    sprite: 'macDog',
    reviewParagraphs: [
      'Bradbury escribe sobre Marte con la cadencia lírica de quien recuerda un verano de infancia en un pueblo pequeño. Sus marcianos de ojos dorados y sus casas que cantan solas tras el fin del mundo siguen conmoviendo como el primer día.',
      'Un libro maravilloso para leer de noche con una lámpara cálida, capítulo a capítulo, disfrutando cada viñeta como un cuento independiente.',
    ],
    favoriteQuote:
      '“La ciencia ficción es en realidad el estudio sociológico del futuro, aquello que el escritor cree que va a suceder uniendo dos y dos.”',
  },
  {
    id: 'rev-16',
    title: 'La invención de Morel',
    author: 'Adolfo Bioy Casares',
    year: '1940',
    date: 'Reseñado en abril 2016',
    rating: 5,
    category: 'Ficción',
    excerpt:
      'Un fugitivo en una isla desierta descubre a un grupo de veraneantes misteriosos que repiten las mismas conversaciones junto al mar una y otra vez.',
    takeaway:
      'Una novela breve y perfecta sobre la ilusión de inmortalidad a través de las máquinas que graban imágenes y sonidos.',
    sprite: 'macAI',
    reviewParagraphs: [
      'Borges calificó la trama de esta novela corta como "perfecta", y no exageraba. Bioy Casares construye un misterio insular donde cada marea, cada puesta de sol y cada diálogo de Faustine encajan como piezas de un reloj.',
      'Su reflexión sobre los aparatos que capturan y reproducen la presencia de las personas resulta hoy más profética y fascinante que nunca.',
    ],
    favoriteQuote:
      '“Estar en una isla habitada por fantasmas artificiales era la más insoportable de las pesadillas; estar enamorado de una de esas imágenes era peor que estar enamorado de un fantasma.”',
  },
  {
    id: 'rev-17',
    title: 'Soy un gato',
    author: 'Natsume Sōseki',
    year: '1905',
    date: 'Reseñado en agosto 2023',
    rating: 4,
    category: 'Ficción',
    excerpt:
      'Un gato sin nombre observa con ironía filosófica las manías, tertulias y contradicciones de un profesor despistado y sus amigos en el Tokio de principios del siglo XX.',
    takeaway:
      'Mirar las costumbres humanas desde la altura silenciosa de un gato en el alféizar relativiza cualquier solemnidad.',
    sprite: 'macCat',
    reviewParagraphs: [
      'El narrador felino de Sōseki no tiene prisa: duerme al sol, caza insectos por deporte y escucha con escepticismo las grandilocuentes discusiones literarias de su dueño, el profesor Kushami.',
      'Repleto de humor tierno y observación aguda, es un libro ideal para quienes conviven con gatos y sospechan que ellos llevan años tomando apuntes sobre nosotros.',
    ],
    favoriteQuote:
      '“Soy un gato. Todavía no tengo nombre. No tengo la menor idea de dónde nací.”',
  },
  {
    id: 'rev-18',
    title: 'Un cuarto propio',
    author: 'Virginia Woolf',
    year: '1929',
    date: 'Reseñado en marzo 2025',
    rating: 5,
    category: 'Ensayo',
    excerpt:
      'Un paseo intelectual por jardines universitarios, bibliotecas y estanterías sobre la libertad creativa, la independencia material y el espacio para escribir.',
    takeaway:
      'Para crear con libertad hacen falta tiempo sin interrupciones, autonomía y una puerta que podamos cerrar por dentro.',
    sprite: 'macBird',
    reviewParagraphs: [
      'Con una prosa viva que avanza como el curso de un río mientras camina por los prados de Oxbridge y consulta el Museo Británico, Virginia Woolf demuestra cómo las condiciones materiales moldean la historia de la literatura.',
      'Más allá de su valor histórico indispensable, sigue siendo una invitación luminosa a defender nuestro propio rincón de lectura y escritura frente a las distracciones del mundo.',
    ],
    favoriteQuote:
      '“No hay cerradura, ni cerrojo, ni barrera que podáis imponer a la libertad de mi mente.”',
  },
];

export const resenas: BookReviewItem[] = INITIAL_BOOK_REVIEWS;

export const INITIAL_VIDEOS: VideoEpisodeItem[] = [
  {
    id: 'vid-1',
    episodeNumber: 'EP. 14',
    channelCode: 'CH 14',
    isNew: true,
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
    channelCode: 'CH 13',
    title: 'Cómo diseñamos el motor de tapete pixelado 16×16 en HTML5 Canvas',
    duration: '11:18',
    date: 'Archivo 2025',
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
    channelCode: 'CH 12',
    title: 'Tarde de lluvia: subrayando a Don Norman con compañía felina',
    duration: '06:55',
    date: 'Archivo 2024',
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
    channelCode: 'CH 02',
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
  {
    id: 'vid-5',
    episodeNumber: 'EP. 11',
    channelCode: 'CH 21',
    title: 'El sonido mecánico de los teclados antiguos y el placer de escribir despacio',
    duration: '07:14',
    date: 'Archivo 2023',
    topic: 'Bitácora Macintosh',
    summary:
      'Comparativa acústica y táctil entre interruptores mecánicos de los años ochenta y cuadernos de papel pluma para redactar borradores.',
    sprite: 'macAI',
    chapters: [
      { time: '00:00', label: 'Por qué el tacto influye en lo que escribimos' },
      { time: '02:40', label: 'Prueba de sonido con micrófono de condensador' },
      { time: '05:15', label: 'Del borrador en libreta a la pantalla de 1-bit' },
    ],
    transcriptNote:
      'Grabado en el escritorio de trabajo con iluminación lateral cálida y capturas directas de pantalla monocromática.',
  },
  {
    id: 'vid-6',
    episodeNumber: 'EP. 10',
    channelCode: 'CH 27',
    title: 'Tres bancas silenciosas para leer a Italo Calvino antes del atardecer',
    duration: '09:05',
    date: 'Archivo 2022',
    topic: 'Lecturas en Banca',
    summary:
      'Recorrido en bicicleta hacia el jardín botánico para comentar Las ciudades invisibles bajo la sombra de los plátanos orientales.',
    sprite: 'parkBench',
    chapters: [
      { time: '00:00', label: 'Llegada en bicicleta al sendero sur' },
      { time: '03:10', label: 'Lectura en voz alta de dos ciudades breves' },
      { time: '06:40', label: 'Luz dorada de las seis de la tarde' },
    ],
    transcriptNote:
      'Incluye tomas fijas del follaje moviéndose con el viento de otoño y páginas subrayadas con lápiz de madera.',
  },
  {
    id: 'vid-7',
    episodeNumber: 'EP. 09',
    channelCode: 'CH 33',
    title: 'Bitácora de observación de aves urbanas: mirlos, gorriones y zorzales',
    duration: '05:48',
    date: 'Archivo 2021',
    topic: 'Paseos y Parques',
    summary:
      'Guía visual y sonora de bolsillo para reconocer cinco especies de aves frecuentes en plazas arboladas sin necesidad de prismáticos.',
    sprite: 'macBird',
    chapters: [
      { time: '00:00', label: 'El canto temprano del zorzal tras el riego' },
      { time: '02:05', label: 'Cómo distinguir siluetas en las ramas altas' },
      { time: '04:10', label: 'Bocetos rápidos de16×16 píxeles en libreta' },
    ],
    transcriptNote:
      'De este episodio nacieron los sprites de aves que hoy flotan en el tapete de fondo del blog.',
  },
  {
    id: 'vid-8',
    episodeNumber: 'EP. 08',
    channelCode: 'CH 42',
    title: 'Restaurando un monitor CRT monocromático de fósforo blanco de 9 pulgadas',
    duration: '12:30',
    date: 'Archivo 2020',
    topic: 'Bitácora Macintosh',
    summary:
      'Crónica de taller: limpieza de chasis, ajuste de geometría horizontal y el brillo inconfundible de los píxeles de 1-bit en cristal curvo.',
    sprite: 'macAI',
    chapters: [
      { time: '00:00', label: 'Apertura cuidadosa y limpieza del gabinete' },
      { time: '04:45', label: 'Calibración de contraste y barrido vertical' },
      { time: '09:20', label: 'Primera pantalla de bienvenida encendida' },
    ],
    transcriptNote:
      'Documental corto de taller sobre la nobleza de los equipos diseñados para ser reparados y durar décadas.',
  },
  {
    id: 'vid-9',
    episodeNumber: 'EP. 07',
    channelCode: 'CH 51',
    title: 'Paseo con perro por el parque viejo después de una tormenta de verano',
    duration: '04:52',
    date: 'Archivo 2019',
    topic: 'Paseos y Parques',
    summary:
      'Un video contemplativo sin locución: solo el sonido de los pasos sobre hojas húmedas, charcos reflejando el cielo y olfateos curiosos.',
    sprite: 'macDog',
    chapters: [
      { time: '00:00', label: 'Olor a tierra mojada en la entrada del parque' },
      { time: '01:50', label: 'Reflejos de las copas en los senderos' },
      { time: '03:35', label: 'Descanso junto a la fuente de piedra' },
    ],
    transcriptNote:
      'Pensado para reproducirse a pantalla completa cuando necesitas una pausa tranquila a mitad de la jornada.',
  },
  {
    id: 'vid-10',
    episodeNumber: 'EP. 06',
    channelCode: 'CH 60',
    title: 'Cómo encuadernar tus propios cuadernos de apuntes con hilo y cartulina',
    duration: '10:04',
    date: 'Archivo 2018',
    topic: 'Lecturas en Banca',
    summary:
      'Tutorial paso a paso de encuadernación japonesa y costura simple de tres agujeros para fabricar libretas que abren completamente planas.',
    sprite: 'pawPrints',
    chapters: [
      { time: '00:00', label: 'Materiales básicos: papel ahuesado, punzón e hilo' },
      { time: '03:40', label: 'Plegado de pliegos y perforación alineada' },
      { time: '07:15', label: 'Costura firme y sello en la portada' },
    ],
    transcriptNote:
      'Un proyecto manual de veinte minutos ideal para una tarde de domingo en casa.',
  },
  {
    id: 'vid-11',
    episodeNumber: 'EP. 05',
    channelCode: 'CH 68',
    title: 'Elogio de la sombra de Tanizaki leído bajo una pérgola de glicinas',
    duration: '07:38',
    date: 'Archivo 2016',
    topic: 'Lecturas en Banca',
    summary:
      'Reflexión en video sobre cómo cambia nuestra concentración cuando leemos papel impreso bajo luz natural filtrada por hojas.',
    sprite: 'parkTree',
    chapters: [
      { time: '00:00', label: 'La penumbra fresca bajo la pérgola' },
      { time: '02:50', label: 'Por qué el papel mate no fatiga la vista' },
      { time: '05:45', label: 'Tres citas de Tanizaki sobre la pátina del tiempo' },
    ],
    transcriptNote:
      'Grabado con lente fijo de 35mm aprovechando únicamente la luz natural de media tarde.',
  },
  {
    id: 'vid-12',
    episodeNumber: 'EP. 04',
    channelCode: 'CH 77',
    title: 'Historia visual del dithering: de los grabados en madera al pixel art',
    duration: '09:40',
    date: 'Archivo 2015',
    topic: 'Bitácora Macintosh',
    summary:
      'Un viaje visual desde las tramas de puntos de los impresores clásicos hasta el algoritmo de Bill Atkinson en MacPaint.',
    sprite: 'macAI',
    chapters: [
      { time: '00:00', label: 'Cómo simular grises usando solo tinta negra' },
      { time: '04:05', label: 'Tramas de Bayer frente a difusión de error' },
      { time: '07:30', label: 'Ejemplos interactivos en nuestro lienzo 1-bit' },
    ],
    transcriptNote:
      'Incluye acercamientos macro a libros antiguos impresos en huecograbado comparados con píxeles al 400%.',
  },
  {
    id: 'vid-13',
    episodeNumber: 'EP. 03',
    channelCode: 'CH 84',
    title: 'Siesta felina al sol de invierno y tres cuentos de Borges para releer',
    duration: '06:15',
    date: 'Archivo 2013',
    topic: 'Lecturas en Banca',
    summary:
      'Charla íntima de sobremesa sobre "La biblioteca de Babel", "Tlön, Uqbar, Orbis Tertius" y el ritmo pausado de las tardes de invierno.',
    sprite: 'macCat',
    chapters: [
      { time: '00:00', label: 'Rayo de sol en la alfombra y ronroneo de fondo' },
      { time: '02:10', label: 'Por qué los cuentos de Borges ganan con los años' },
      { time: '04:50', label: 'Ediciones de bolsillo recomendadas' },
    ],
    transcriptNote:
      'Uno de los videos más queridos del archivo por su atmósfera cálida y doméstica.',
  },
  {
    id: 'vid-14',
    episodeNumber: 'EP. 02',
    channelCode: 'CH 95',
    title: 'Mapa sonoro de cinco parques al amanecer: viento, fuentes y bicicletas',
    duration: '08:10',
    date: 'Archivo 2011',
    topic: 'Paseos y Parques',
    summary:
      'Crónica audiovisual de cinco parques recorridos entre las seis y las siete de la mañana, cuando la ciudad apenas empieza a despertar.',
    sprite: 'parkBench',
    chapters: [
      { time: '00:00', label: 'Parque de los Olmos a las 06:10 AM' },
      { time: '03:00', label: 'El murmullo de la fuente circular' },
      { time: '06:05', label: 'Primeros rayos de sol sobre las bancas de madera' },
    ],
    transcriptNote:
      'Grabación binaural original conservada desde los primeros años del archivo digital.',
  },
];

export const videos: VideoEpisodeItem[] = INITIAL_VIDEOS;

export const INITIAL_CURATED_QUOTES: CuratedQuoteItem[] = [
  {
    id: 'q-1',
    text: '“La simplicidad consiste en restar lo obvio y añadir lo significativo.”',
    author: 'John Maeda',
    source: 'Las leyes de la simplicidad (2006)',
    theme: 'Simplicidad y Diseño',
    isFeatured: true,
    isNew: true,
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
    text: '“En cada paseo con la naturaleza uno recibe mucho más de lo que anda buscando.”',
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
    text: '“Todos los pensamientos verdaderamente grandes se conciben mientras caminamos al aire libre.”',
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
  {
    id: 'q-7',
    text: '“Un ícono en pantalla debe leerse como una señal de tráfico, no como un cuadro barroco.”',
    author: 'Susan Kare',
    source: 'Cuadernos de Macintosh (1984)',
    theme: 'Simplicidad y Diseño',
  },
  {
    id: 'q-8',
    text: '“Siempre imaginé que el Paraíso sería algún tipo de biblioteca silenciosa al caer la tarde.”',
    author: 'Jorge Luis Borges',
    source: 'Poema de los dones (1960)',
    theme: 'Lectura y Calma',
  },
  {
    id: 'q-9',
    text: '“El tiempo pasado con gatos nunca es tiempo perdido; ellos conocen la arquitectura del reposo.”',
    author: 'Sigmund Freud',
    source: 'Cartas desde Viena',
    theme: 'Animales y Vida',
  },
  {
    id: 'q-10',
    text: '“Fui a los bosques porque quería vivir deliberadamente y distinguir lo esencial de la prisa.”',
    author: 'Henry David Thoreau',
    source: 'Walden (1854)',
    theme: 'Naturaleza y Caminatas',
  },
  {
    id: 'q-11',
    text: '“Los detalles no son los detalles: los detalles son el diseño mismo cuando nadie los fuerza.”',
    author: 'Charles Eames',
    source: 'Conversaciones de taller',
    theme: 'Simplicidad y Diseño',
  },
  {
    id: 'q-12',
    text: '“Un clásico es un libro que nunca termina de decir lo que tiene que decir a quien lo relee.”',
    author: 'Italo Calvino',
    source: 'Por qué leer los clásicos (1991)',
    theme: 'Lectura y Calma',
  },
  {
    id: 'q-13',
    text: '“Los perros son nuestro vínculo cotidiano con el paraíso: no conocen la prisa ni la doble intención.”',
    author: 'Milan Kundera',
    source: 'La insoportable levedad del ser',
    theme: 'Animales y Vida',
  },
  {
    id: 'q-14',
    text: '“Caminar sin rumbo fijo por un parque conocido es la forma más honesta de ordenar la memoria.”',
    author: 'Robert Walser',
    source: 'El paseo (1917)',
    theme: 'Naturaleza y Caminatas',
  },
  {
    id: 'q-15',
    text: '“La tecnología más serena es aquella que desaparece de la vista para dejarnos pensar en paz.”',
    author: 'Mark Weiser',
    source: 'La computadora del siglo XXI (1991)',
    theme: 'Simplicidad y Diseño',
  },
  {
    id: 'q-16',
    text: '“Subrayar un libro con lápiz de madera es dejar una huella silenciosa para el lector que seremos mañana.”',
    author: 'Alberto Manguel',
    source: 'Una historia de la lectura (1996)',
    theme: 'Lectura y Calma',
  },
  {
    id: 'q-17',
    text: '“Observar a los pájaros en las ramas altas enseña que el silencio también tiene su propia música.”',
    author: 'Rachel Carson',
    source: 'El sentido del asombro (1956)',
    theme: 'Animales y Vida',
  },
  {
    id: 'q-18',
    text: '“La belleza habita en la penumbra tranquila de una habitación donde la luz entra sin deslumbrar.”',
    author: 'Jun’ichirō Tanizaki',
    source: 'El elogio de la sombra (1933)',
    theme: 'Lectura y Calma',
  },
  {
    id: 'q-19',
    text: '“La perfección se alcanza no cuando no hay nada más que añadir, sino cuando no queda nada por quitar.”',
    author: 'Antoine de Saint-Exupéry',
    source: 'Tierra de hombres (1939)',
    theme: 'Simplicidad y Diseño',
  },
  {
    id: 'q-20',
    text: '“El sendero bajo los árboles viejos siempre sabe escuchar lo que el ruido de la calle interrumpe.”',
    author: 'Antonio Machado',
    source: 'Campos de Castilla (1912)',
    theme: 'Naturaleza y Caminatas',
  },
];

export const quotes: CuratedQuoteItem[] = INITIAL_CURATED_QUOTES;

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

export type PodcastCategory =
  | 'Conversaciones'
  | 'Cultura Digital'
  | 'Libros y Lectura'
  | 'Crónicas Sonoras';

export const PODCAST_CATEGORIES: ('Todos' | PodcastCategory)[] = [
  'Todos',
  'Conversaciones',
  'Cultura Digital',
  'Libros y Lectura',
  'Crónicas Sonoras',
];

export interface PodcastEpisodeItem {
  id: string;
  episodeNumber: string;
  title: string;
  summary: string;
  duration: string;
  category: PodcastCategory;
  originalDateLabel: string;
  isNew?: boolean;
  sprite: MainSpriteKey;
  audioUrl?: string;
  showNotes: string[];
}

export const INITIAL_PODCASTS: PodcastEpisodeItem[] = [
  {
    id: 'pod-08',
    episodeNumber: 'EP. 08',
    title: 'La estética del bit: por qué las pantallas monocromáticas descansan la mente',
    summary:
      'Conversamos sobre el diseño de interfaces de 1 bit en el Macintosh de 1984, la caligrafía de píxeles de Susan Kare y cómo recuperar la atención serena lejos del ruido visual moderno.',
    duration: '24:15',
    category: 'Cultura Digital',
    originalDateLabel: 'Temporada actual · Estreno reciente',
    isNew: true,
    sprite: 'macAI',
    audioUrl: '#antena-ep-08',
    showNotes: [
      '00:00 — Introducción: el sonido de arranque de un Macintosh 128K y el papel digital.',
      '07:40 — Cómo la restricción de un solo bit obligó a diseñar íconos memorables y humanos.',
      '16:20 — Consejos prácticos para configurar un entorno de lectura monocromático en casa.',
    ],
  },
  {
    id: 'pod-07',
    episodeNumber: 'EP. 07',
    title: 'Cuadernos de bolsillo y bibliotecas vivas: el arte de anotar en los márgenes',
    summary:
      'Un recorrido íntimo por nuestros libros subrayados, las fichas de cartulina de las viejas bibliotecas y por qué escribir a mano fija las ideas mejor que cualquier nube.',
    duration: '31:40',
    category: 'Libros y Lectura',
    originalDateLabel: 'Archivo sonoro · Edición de otoño',
    isNew: false,
    sprite: 'macCat',
    audioUrl: '#antena-ep-07',
    showNotes: [
      '00:00 — La textura del papel ahuesado y el lápiz de grafito 2B.',
      '11:15 — Lecturas comentadas: Borges, Calvino y Alberto Manguel.',
      '23:50 — Cómo organizar un fichero personal de citas y hallazgos.',
    ],
  },
  {
    id: 'pod-06',
    episodeNumber: 'EP. 06',
    title: 'Caminar sin auriculares: paisaje sonoro de los parques al amanecer',
    summary:
      'Salimos con una grabadora de campo a registrar el canto de las aves, el crujido de las hojas secas y el ritmo pausado de las bancas de madera antes de que despierte la ciudad.',
    duration: '19:50',
    category: 'Crónicas Sonoras',
    originalDateLabel: 'Archivo sonoro · Crónica de campo',
    isNew: false,
    sprite: 'parkTree',
    audioUrl: '#antena-ep-06',
    showNotes: [
      '00:00 — Grabación binaural desde el sendero de los plátanos a las 06:45 AM.',
      '08:10 — Thoreau, Robert Walser y la filosofía del paseo sin destino.',
      '14:30 — Identificando tres especies de pájaros urbanos por su trino matutino.',
    ],
  },
  {
    id: 'pod-05',
    episodeNumber: 'EP. 05',
    title: 'Jardines digitales frente al algoritmo: construir tu propia casa en la web',
    summary:
      'Charlamos sobre el renacimiento de los blogs personales, las páginas artesanales en HTML y el placer de publicar a tu propio ritmo sin perseguir métricas ni tendencias.',
    duration: '28:05',
    category: 'Cultura Digital',
    originalDateLabel: 'Archivo sonoro · Mesa de estudio',
    isNew: false,
    sprite: 'parkBench',
    audioUrl: '#antena-ep-05',
    showNotes: [
      '00:00 — ¿Qué significa cuidar un jardín digital frente al flujo infinito?',
      '10:25 — La arquitectura de archivos perennes que no caducan con el calendario.',
      '20:15 — Herramientas simples y duraderas para escribir en internet.',
    ],
  },
  {
    id: 'pod-04',
    episodeNumber: 'EP. 04',
    title: 'Compañeros de estudio: lo que los perros y gatos nos enseñan sobre la pausa',
    summary:
      'Una conversación cálida sobre la presencia silenciosa de nuestras mascotas junto al escritorio, sus rituales de sol en la alfombra y la sabiduría del descanso sin culpa.',
    duration: '22:30',
    category: 'Conversaciones',
    originalDateLabel: 'Archivo sonoro · Sobremesa',
    isNew: false,
    sprite: 'macDog',
    audioUrl: '#antena-ep-04',
    showNotes: [
      '00:00 — El gato que duerme junto al teclado como metrónomo de calma.',
      '09:45 — Los paseos vespertinos con perros como ritual para cerrar la jornada.',
      '17:10 — Literatura y animales de compañía: de Montaigne a Kundera.',
    ],
  },
  {
    id: 'pod-03',
    episodeNumber: 'EP. 03',
    title: 'Máquinas que hacen clic: teclados mecánicos, tableros Solari y cintas de casete',
    summary:
      'Exploramos por qué extrañamos la respuesta física de los botones, el aleteo mecánico de los tableros de estación y los objetos analógicos que envejecen con dignidad.',
    duration: '26:18',
    category: 'Crónicas Sonoras',
    originalDateLabel: 'Archivo sonoro · Laboratorio acústico',
    isNew: false,
    sprite: 'macBird',
    audioUrl: '#antena-ep-03',
    showNotes: [
      '00:00 — Muestreo sonoro: tableros Split-Flap de aeropuerto y fichas de madera.',
      '11:00 — La ergonomía afectiva de los objetos que ofrecen resistencia táctil.',
      '19:40 — Síntesis de audio en 1 bit con Web Audio API.',
    ],
  },
  {
    id: 'pod-02',
    episodeNumber: 'EP. 02',
    title: 'Releer en tiempos de prisa: cinco clásicos breves para una tarde de lluvia',
    summary:
      'Seleccionamos cinco novelas cortas y ensayos luminosos que se pueden disfrutar en una sola sentada con una taza de café caliente y la ventana entreabierta.',
    duration: '25:10',
    category: 'Libros y Lectura',
    originalDateLabel: 'Archivo sonoro · Club de lectura',
    isNew: false,
    sprite: 'pawPrints',
    audioUrl: '#antena-ep-02',
    showNotes: [
      '00:00 — Por qué la relectura descubre capítulos que antes no estábamos listos para ver.',
      '08:50 — Recomendaciones: Tanizaki, Natalia Ginzburg y Juan Rulfo.',
      '18:40 — Notas de nuestros oyentes sobre sus libros de cabecera.',
    ],
  },
  {
    id: 'pod-01',
    episodeNumber: 'EP. 01',
    title: 'Manifiesto Antena: encender una señal propia en la frecuencia de la calma',
    summary:
      'Episodio inaugural donde contamos el origen de este espacio: una bitácora de apuntes, libros, videos, frases y conversaciones para quienes disfrutan pensar despacio.',
    duration: '17:45',
    category: 'Conversaciones',
    originalDateLabel: 'Archivo sonoro · Episodio piloto',
    isNew: false,
    sprite: 'macAI',
    audioUrl: '#antena-ep-01',
    showNotes: [
      '00:00 — Bienvenida a la frecuencia de Antena.OS.',
      '06:15 — Las secciones de nuestro escritorio Macintosh y cómo personalizarlas.',
      '13:00 — Invitación abierta a recorrer el archivo sin prisa.',
    ],
  },
];

export const podcasts: PodcastEpisodeItem[] = INITIAL_PODCASTS;

