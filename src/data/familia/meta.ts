import type { GameMeta, Team, TiebreakerQuestion } from '../../types';

export const FAMILIA_GAMES_META: GameMeta[] = [
  {
    id: 'boom',
    order: 1,
    title: '¡BOOM! de Nochebuena',
    subtitle: 'Desmonta mitos navideños contrarreloj',
    tvShow: 'Inspirado en ¡Boom!',
    duration: '8 min',
    accent: 'from-rose-500 to-orange-500',
    badge: 'Calentamiento',
    description:
      'Corta los 3 cables verdaderos y deja intacto el dato falso o mito popular antes de que estalle la sobremesa.',
  },
  {
    id: 'ruleta',
    order: 2,
    title: 'La Ruleta de la Sobremesa',
    subtitle: 'Gira, acierta y resuelve el panel',
    tvShow: 'Inspirado en La Ruleta de la Suerte',
    duration: '10 min',
    accent: 'from-amber-400 to-yellow-500',
    badge: 'Estrategia',
    description:
      'Gira la ruleta, esquiva la quiebra y destapa citas célebres, cine, tradiciones y verdades de sobremesa navideña.',
  },
  {
    id: 'millonario',
    order: 3,
    title: '¿Quién quiere ser el Gordo?',
    subtitle: 'Cultura, arte, historia y cine con comodines',
    tvShow: 'Inspirado en ¿Quién quiere ser millonario?',
    duration: '10 min',
    accent: 'from-sky-400 to-indigo-500',
    badge: 'Tensión',
    description:
      'Sube los tres niveles de dificultad con el 50:50, Pista Cultural y Comodín de la Mesa. ¿Respuesta definitiva?',
  },
  {
    id: 'atrapa',
    order: 4,
    title: 'Atrapa el Aguinaldo',
    subtitle: 'Reparte tus 10 monedas entre las trampillas',
    tvShow: 'Inspirado en Atrapa un Millón',
    duration: '10 min',
    accent: 'from-emerald-400 to-teal-500',
    badge: 'Apuestas',
    description:
      'Discute en familia cómo repartir las 10 monedas en curiosidades navideñas de todo el mundo antes de abrir las trampillas.',
  },
  {
    id: 'letras',
    order: 5,
    title: 'Cifras y Letras: Sobremesa',
    subtitle: 'Forma las palabras más largas en castellano',
    tvShow: 'Inspirado en Cifras y Letras',
    duration: '8 min',
    accent: 'from-purple-500 to-fuchsia-500',
    badge: 'Agilidad',
    description:
      'Palabras largas navideñas desordenadas: teclea todas las palabras que podáis formar y suma más cuanto más largas sean.',
  },
  {
    id: 'rosco',
    order: 6,
    title: 'El Rosco Familiar',
    subtitle: 'Duelo clásico para 2 equipos (A–Z)',
    tvShow: 'Inspirado en Pasapalabra',
    duration: '12–15 min',
    accent: 'from-blue-500 to-cyan-400',
    badge: 'Gran Final',
    description:
      'Duelo cara a cara como en el programa real: 2 equipos, 2 roscos distintos de 25 palabras para adultos y reloj independiente.',
  },
];

export const FAMILIA_TEAM_PRESETS: Array<{ name: string; color: string; emoji: string }> = [
  { name: 'Turrón del Duro', color: '#F5C542', emoji: '🍯' },
  { name: 'Los del Roscón con Nata', color: '#38BDF8', emoji: '🍰' },
  { name: 'Cava y Polvorones', color: '#F43F5E', emoji: '🥂' },
  { name: 'Pandereta y Zambomba', color: '#10B981', emoji: '🥁' },
  { name: 'Los del Haba', color: '#A855F7', emoji: '🫘' },
  { name: 'Sobremesa Infinita', color: '#FB923C', emoji: '☕' },
  { name: 'Magos de Última Hora', color: '#14B8A6', emoji: '🎁' },
  { name: 'Estrella de Nochebuena', color: '#EC4899', emoji: '✨' },
  { name: 'Campanadas en Sol', color: '#EAB308', emoji: '🍇' },
  { name: 'Espumillón y Glamour', color: '#6366F1', emoji: '🎄' },
];

export const FAMILIA_DEFAULT_TEAMS: Team[] = FAMILIA_TEAM_PRESETS.slice(0, 4).map((p, idx) => ({
  id: `fam-team-${idx + 1}`,
  ...p,
  score: 0,
}));

export const FAMILIA_TIEBREAKERS: TiebreakerQuestion[] = [
  {
    id: 'ftb-1',
    question:
      '¿En qué año se celebró en Cádiz el primer Sorteo Extraordinario de la Lotería de Navidad en España?',
    answerNumber: 1812,
    unit: 'año',
    explanation:
      'El primer sorteo tuvo lugar el 18 de diciembre de 1812 en Cádiz, en plena Guerra de la Independencia, para recaudar fondos para la Hacienda pública.',
  },
  {
    id: 'ftb-2',
    question:
      '¿En qué año publicó Charles Dickens su famosa novela «Cuento de Navidad» (A Christmas Carol)?',
    answerNumber: 1843,
    unit: 'año',
    explanation:
      'Publicada el 19 de diciembre de 1843 en Londres, agotó su primera edición en apenas cinco días y transformó la imagen moderna de la Navidad.',
  },
  {
    id: 'ftb-3',
    question:
      '¿En qué año tuvo lugar la famosa Tregua de Navidad en las trincheras del frente occidental durante la Primera Guerra Mundial?',
    answerNumber: 1914,
    unit: 'año',
    explanation:
      'En la Nochebuena de 1914, soldados alemanes y británicos cantaron villancicos desde sus trincheras, salieron a tierra de nadie, intercambiaron comida e incluso jugaron al fútbol.',
  },
  {
    id: 'ftb-4',
    question:
      '¿En qué año retransmitió Televisión Española (TVE) por primera vez en directo las Campanadas de Nochevieja desde la Puerta del Sol?',
    answerNumber: 1962,
    unit: 'año',
    explanation:
      'El 31 de diciembre de 1962 TVE emitió las primeras campanadas televisadas en España, convirtiendo el reloj de la Casa de Correos en un ritual compartido.',
  },
];

export const FAMILIA_TAKEAWAYS: Array<{ title: string; text: string }> = [
  {
    title: 'Historia viva en cada costumbre',
    text: 'Detrás del turrón, la Lotería de 1812, las 12 uvas o «Noche de Paz» hay siglos de historia europea, ingenio popular y memoria compartida.',
  },
  {
    title: 'Mitos que la cultura convirtió en clásicos',
    text: 'Coca-Cola no inventó el traje rojo de Santa Claus (ya existía en ilustraciones del siglo XIX) y el año 0 jamás existió en el calendario histórico.',
  },
  {
    title: 'Una fiesta que une arte, cine y fe',
    text: 'De Velázquez y Händel a Dickens y Frank Capra, la Navidad ha inspirado algunas de las obras más humanas y luminosas de nuestra cultura.',
  },
  {
    title: 'Lo mejor del concurso: la sobremesa',
    text: 'Más allá de los puntos del marcador, el verdadero premio de estas fechas es compartir risas, conversación y tiempo juntos alrededor de la mesa.',
  },
];
