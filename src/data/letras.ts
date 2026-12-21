import type { LetrasRound } from '../types';

export const LETRAS_ROUNDS: LetrasRound[] = [
  // --- NIVEL 1: 6–7 LETRAS (150 pts) ---
  {
    id: 'let-1',
    tier: 'facil',
    points: 150,
    category: 'Objeto del Portal',
    word: 'PESEBRE',
    clue: 'Comedero de animales donde María acostó al Niño recién nacido.',
    explanation:
      'San Lucas menciona el pesebre tres veces (Lc 2,7.12.16) como la gran señal de humildad que los ángeles dieron a los pastores para reconocer al Mesías.',
    citation: 'Lucas 2,7-16',
  },
  {
    id: 'let-2',
    tier: 'facil',
    points: 150,
    category: 'Personaje del Evangelio',
    word: 'GABRIEL',
    clue: 'Arcángel que anunció a María en Nazaret que sería la madre de Jesús.',
    explanation:
      'Su nombre hebreo significa «Fuerza de Dios». En la Biblia aparece siempre anunciando momentos decisivos de la historia de la salvación.',
    citation: 'Lucas 1,26-38',
  },
  {
    id: 'let-3',
    tier: 'facil',
    points: 150,
    category: 'Lugar de Galilea',
    word: 'NAZARET',
    clue: 'Pequeña aldea donde vivían José y María y donde creció Jesús.',
    explanation:
      'Era un pueblo diminuto y desconocido en el siglo I, tanto que Natanael preguntó: «¿De Nazaret puede salir algo bueno?» (Jn 1,46).',
    citation: 'Lucas 2,39-40',
  },
  {
    id: 'let-4',
    tier: 'facil',
    points: 150,
    category: 'Personaje Histórico',
    word: 'HERODES',
    clue: 'Rey de Judea al que los Magos preguntaron dónde había nacido el nuevo rey.',
    explanation:
      'Herodes el Grande era célebre por sus construcciones monumentales y también por su obsesión por conservar el poder a toda costa.',
    citation: 'Mateo 2,1-16',
  },
  {
    id: 'let-5',
    tier: 'facil',
    points: 150,
    category: 'Primeros Visitantes',
    word: 'PASTORES',
    clue: 'Hombres humildes que cuidaban su rebaño de noche y fueron los primeros en llegar al portal.',
    explanation:
      'Que el cielo se abriera primero para los pastores demuestra que el mensaje de Navidad empieza por los más sencillos.',
    citation: 'Lucas 2,8-20',
  },

  // --- NIVEL 2: 8–9 LETRAS (250 pts) ---
  {
    id: 'let-6',
    tier: 'medio',
    points: 250,
    category: 'Tiempo Litúrgico',
    word: 'ADVIENTO',
    clue: 'Las cuatro semanas de preparación y espera anteriores a la Navidad.',
    explanation:
      '«Adviento» viene del latín adventus («venida»). Con las cuatro velas de su corona, la Iglesia prepara el corazón para recibir a Jesús.',
    citation: 'Calendario Litúrgico',
  },
  {
    id: 'let-7',
    tier: 'medio',
    points: 250,
    category: 'Fiesta del 6 de Enero',
    word: 'EPIFANÍA',
    clue: 'Solemnidad cristiana cuyo nombre griego significa «manifestación».',
    explanation:
      'Conmemora que Jesús no nace solo para un grupo cerrado, sino que se manifiesta a todos los pueblos del mundo, representados en los Magos.',
    citation: 'Mateo 2,1-12',
  },
  {
    id: 'let-8',
    tier: 'medio',
    points: 250,
    category: 'Dones de los Magos',
    word: 'INCIENSO',
    clue: 'Resina aromática regalada a Jesús como signo de que es Dios.',
    explanation:
      'En el mundo antiguo, el incienso se quemaba en los templos en honor a la divinidad; los Magos lo ofrecen junto al oro y la mirra.',
    citation: 'Mateo 2,11',
  },
  {
    id: 'let-9',
    tier: 'medio',
    points: 250,
    category: 'Nombre Profético',
    word: 'EMMANUEL',
    clue: 'Nombre hebreo anunciado por Isaías que significa «Dios con nosotros».',
    explanation:
      'Mateo lo cita al inicio de su Evangelio (Mt 1,23) para resumir el sentido de la Navidad: Dios camina a nuestro lado.',
    citation: 'Isaías 7,14 · Mateo 1,23',
  },
  {
    id: 'let-10',
    tier: 'medio',
    points: 250,
    category: 'Símbolo de Belén',
    word: 'ESTRELLA',
    clue: 'Señal luminosa en el cielo que guio a los Magos desde Oriente.',
    explanation:
      'Para los cristianos simboliza la luz de la fe y de la razón buscando la verdad. Giotto la popularizó con cola de cometa en el siglo XIV.',
    citation: 'Mateo 2,2-10',
  },

  // --- NIVEL 3: 9–11 LETRAS (400 pts) ---
  {
    id: 'let-11',
    tier: 'dificil',
    points: 400,
    category: 'Historia del Belén',
    word: 'FRANCISCO',
    clue: 'Santo italiano de Asís que ideó el primer belén viviente en Greccio (1223).',
    explanation:
      'San Francisco quiso que los habitantes del pueblo pudieran ver con sus propios ojos la pobreza, cercanía y ternura del nacimiento de Jesús.',
    citation: 'Greccio, Nochebuena de 1223',
  },
  {
    id: 'let-12',
    tier: 'dificil',
    points: 400,
    category: 'Música Tradicional',
    word: 'VILLANCICO',
    clue: 'Canto popular navideño que originalmente era la canción de las «villas» medievales.',
    explanation:
      'Nacieron como canciones populares de los pueblos en la Península Ibérica y desde el siglo XVI la Iglesia los llenó de letras navideñas.',
  },
  {
    id: 'let-13',
    tier: 'dificil',
    points: 400,
    category: 'Noche del 24 de Diciembre',
    word: 'NOCHEBUENA',
    clue: 'Víspera del nacimiento de Jesús que culmina tradicionalmente con la Misa del Gallo.',
    explanation:
      'Es la noche en la que las familias se reúnen para celebrar la buena noticia del nacimiento de Jesús en Belén.',
  },
  {
    id: 'let-14',
    tier: 'dificil',
    points: 400,
    category: 'Escena del Evangelio',
    word: 'ANUNCIACIÓN',
    clue: 'Momento en el que María recibe el mensaje del ángel y responde «hágase en mí».',
    explanation:
      'La Iglesia celebra esta solemnidad el 25 de marzo, exactamente nueve meses antes del 25 de diciembre.',
    citation: 'Lucas 1,26-38',
  },
  {
    id: 'let-15',
    tier: 'dificil',
    points: 400,
    category: 'Teología de la Navidad',
    word: 'ENCARNACIÓN',
    clue: 'Misterio central cristiano: el Hijo de Dios se hace plenamente ser humano en Jesús.',
    explanation:
      '«Y la Palabra se hizo carne y habitó entre nosotros» (Jn 1,14). Dios no nos mira desde lejos: comparte nuestra propia vida humana.',
    citation: 'Juan 1,14',
  },
];
