import type { GameMeta, Team, TiebreakerQuestion } from '../types';

export const GAMES_META: GameMeta[] = [
  {
    id: 'boom',
    order: 1,
    title: '¡BOOM! de Belén',
    subtitle: 'Desactiva la bomba navideña',
    tvShow: 'Inspirado en ¡Boom!',
    duration: '8 min',
    accent: 'from-rose-500 to-orange-500',
    badge: 'Calentamiento',
    description:
      'Corta los 3 cables verdaderos y deja intacto el mito o cable trampa antes de que la bomba explote en clase.',
  },
  {
    id: 'ruleta',
    order: 2,
    title: 'La Ruleta de la Estrella',
    subtitle: 'Gira, acierta y resuelve el panel',
    tvShow: 'Inspirado en La Ruleta de la Suerte',
    duration: '10 min',
    accent: 'from-amber-400 to-yellow-500',
    badge: 'Estrategia',
    description:
      'Gira la ruleta navideña, compra vocales, esquiva a Herodes (¡Quiebra!) y resuelve citas y símbolos de la Navidad.',
  },
  {
    id: 'millonario',
    order: 3,
    title: '¿Quién quiere ser Rey Mago?',
    subtitle: 'Mirra, Incienso y Oro con comodines',
    tvShow: 'Inspirado en ¿Quién quiere ser millonario?',
    duration: '10 min',
    accent: 'from-sky-400 to-indigo-500',
    badge: 'Tensión',
    description:
      'Sube la escalera de puntos usando el 50:50, el Comodín de la Biblia y el Comodín del Público. ¿Respuesta definitiva?',
  },
  {
    id: 'atrapa',
    order: 4,
    title: 'Atrapa el Tesoro de Oriente',
    subtitle: 'Reparte tus 10 talentos en las trampillas',
    tvShow: 'Inspirado en Atrapa un Millón',
    duration: '10 min',
    accent: 'from-emerald-400 to-teal-500',
    badge: 'Apuestas',
    description:
      'Debate en equipo cómo repartir 10 monedas de oro entre las trampillas. ¡Solo sobreviven las colocadas en la respuesta correcta!',
  },
  {
    id: 'letras',
    order: 5,
    title: 'Letras de Belén',
    subtitle: 'Ordena las letras desordenadas',
    tvShow: 'Inspirado en Cifras y Letras',
    duration: '8 min',
    accent: 'from-purple-500 to-fuchsia-500',
    badge: 'Agilidad',
    description:
      'Palabras navideñas largas desordenadas: prueba palabras desde el teclado, suma más puntos cuanto más largas sean y busca el Pleno.',
  },
  {
    id: 'rosco',
    order: 6,
    title: 'El Rosco de Pasapalabra',
    subtitle: 'La Gran Final de la A a la Z',
    tvShow: 'Inspirado en Pasapalabra',
    duration: '12–15 min',
    accent: 'from-blue-500 to-cyan-400',
    badge: 'Gran Final',
    description:
      '25 letras navideñas en modo Duelo (2 roscos distintos) o por Relevos entre todos los equipos para decidir al campeón.',
  },
];

export const TEAM_PRESETS: Array<{ name: string; color: string; emoji: string }> = [
  { name: 'Estrella de Oriente', color: '#F5C542', emoji: '⭐' },
  { name: 'Los Pastores de Belén', color: '#38BDF8', emoji: '🐑' },
  { name: 'Caravana de Magos', color: '#F43F5E', emoji: '👑' },
  { name: 'Ángeles de Nazaret', color: '#10B981', emoji: '🕊️' },
  { name: 'Campanas de Adviento', color: '#A855F7', emoji: '🔔' },
  { name: 'Reyes del Pesebre', color: '#FB923C', emoji: '🎄' },
  { name: 'Portal de Judea', color: '#14B8A6', emoji: '🕯️' },
  { name: 'Coro de Belén', color: '#EC4899', emoji: '🎺' },
  { name: 'Camellos de Oriente', color: '#EAB308', emoji: '🐪' },
  { name: 'Luces de Nochebuena', color: '#6366F1', emoji: '🎁' },
];

export const DEFAULT_TEAMS: Team[] = TEAM_PRESETS.slice(0, 4).map((preset, idx) => ({
  id: `team-${idx + 1}`,
  ...preset,
  score: 0,
}));

export const TIEBREAKER_QUESTIONS: TiebreakerQuestion[] = [
  {
    id: 'tb-1',
    question:
      '¿En qué año montó San Francisco de Asís en Greccio (Italia) el primer belén viviente documentado de la historia?',
    answerNumber: 1223,
    unit: 'año',
    explanation:
      'En la Nochebuena de 1223, Francisco de Asís recreó el pesebre en una cueva de Greccio para que la gente sencilla pudiera «ver con sus propios ojos» la humildad de Belén.',
  },
  {
    id: 'tb-2',
    question:
      '¿Cuántos kilómetros aproximados separan Nazaret de Belén en línea de camino antiguo (el viaje de José y María)?',
    answerNumber: 145,
    unit: 'km',
    explanation:
      'El recorrido desde Nazaret (Galilea) hasta Belén (Judea) rondaba entre 140 y 150 km a pie o en burro, lo que suponía unos 4 o 5 días de travesía.',
  },
  {
    id: 'tb-3',
    question:
      '¿En qué año fue la primera celebración documentada del 25 de diciembre como fiesta de Navidad en Roma (Cronógrafo de Filócalo)?',
    answerNumber: 336,
    unit: 'd. C.',
    explanation:
      'El calendario romano conocido como Cronógrafo del 354 recoge ya en el año 336 la mención «Natus Christus in Betleem Iudeae» el 25 de diciembre.',
  },
  {
    id: 'tb-4',
    question:
      '¿En qué año se estrenó por primera vez en Austria el villancico más famoso del mundo, «Noche de Paz» (Stille Nacht)?',
    answerNumber: 1818,
    unit: 'año',
    explanation:
      'Se cantó por primera vez el 24 de diciembre de 1818 en Oberndorf (Austria), con letra del sacerdote Joseph Mohr y música de Franz Xaver Gruber.',
  },
];

export const GALA_TAKEAWAYS: Array<{ title: string; text: string }> = [
  {
    title: 'Evangelio vs. Tradición popular',
    text: 'Los Evangelios (Mateo y Lucas) no mencionan el buey ni la mula, ni dicen que los Magos fueran tres reyes; esos detalles nacieron del arte, la piedad popular y escritos posteriores.',
  },
  {
    title: 'El corazón de la Navidad: Encarnación',
    text: 'Más allá de luces y regalos, para los cristianos la Navidad celebra a Emmanuel («Dios con nosotros»): Dios entra en la historia humana desde la sencillez de un pesebre.',
  },
  {
    title: 'Un mensaje universal desde el principio',
    text: 'Lucas pone a los pastores (los más humildes de Israel) y Mateo a los Magos de Oriente (extranjeros sabios): Jesús nace para todos, sin fronteras ni categorías.',
  },
  {
    title: 'Símbolos con historia viva',
    text: 'El belén de San Francisco (1223), la corona de Adviento, los dones de los Magos (oro, incienso y mirra) y San Nicolás siguen recordándonos el sentido profundo de estas fiestas.',
  },
];
