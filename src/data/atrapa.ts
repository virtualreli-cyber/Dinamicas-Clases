import type { AtrapaRound } from '../types';

export const ATRAPA_ROUNDS: AtrapaRound[] = [
  {
    id: 'atr-1',
    category: 'Cultura y Liturgia',
    question: '¿Cuándo termina oficialmente el Tiempo de Navidad en el calendario litúrgico de la Iglesia Católica?',
    options: [
      'El 25 de diciembre por la noche',
      'El 1 de enero (Año Nuevo)',
      'El 6 de enero (Epifanía)',
      'El domingo siguiente a Reyes (Bautismo del Señor)',
    ],
    correctIndex: 3,
    explanation:
      'Aunque en las calles se quitan las luces el 7 de enero, litúrgicamente la Navidad se prolonga hasta la fiesta del Bautismo del Señor, el domingo posterior a la Epifanía.',
  },
  {
    id: 'atr-2',
    category: 'Los Evangelios',
    question: '¿Qué profesión tenía San José según la palabra griega «tekton» que usan los Evangelios?',
    options: [
      'Pastor de ovejas en Belén',
      'Artesano constructor (madera, piedra y obra)',
      'Sacerdote del Templo de Jerusalén',
      'Pescador del lago de Galilea',
    ],
    correctIndex: 1,
    explanation:
      'Solemos traducir «tekton» como carpintero, pero en la Galilea del siglo I designaba a un artesano polivalente que trabajaba tanto la madera como la piedra y pequeñas construcciones.',
    citation: 'Mateo 13,55 · Marcos 6,3',
  },
  {
    id: 'atr-3',
    category: 'Tradiciones de Navidad',
    question: '¿Qué color tiene la 3.ª vela de la Corona de Adviento (Domingo de Gaudete, «alegraos»)?',
    options: ['Blanco brillante', 'Rosa', 'Verde esmeralda', 'Dorado'],
    correctIndex: 1,
    explanation:
      'Tres velas son moradas (espera y conversión), pero la tercera es rosa para celebrar el «Domingo de la Alegría» (Gaudete), porque la Navidad ya está muy cerca.',
  },
  {
    id: 'atr-4',
    category: 'Navidad en el Mundo',
    question: '¿En qué país nació la tradición moderna del árbol de Navidad decorado con luces (entonces velas) en el siglo XVI?',
    options: ['Estados Unidos', 'Alemania', 'Egipto', 'España'],
    correctIndex: 1,
    explanation:
      'Los primeros árboles navideños documentados surgieron en Alemania y Alsacia en el siglo XVI, como símbolo de la vida que no muere en invierno y de Cristo, «Árbol de Vida».',
  },
  {
    id: 'atr-5',
    category: 'Personajes del Nacimiento',
    question: '¿Cuál era el parentesco exacto entre Juan el Bautista y Jesús según el Evangelio de Lucas?',
    options: [
      'Eran hermanos gemelos',
      'Juan era tío de Jesús',
      'Eran parientes (primos) y Juan le llevaba 6 meses',
      'No tenían ninguna relación familiar',
    ],
    correctIndex: 2,
    explanation:
      'El ángel Gabriel dijo a María que su pariente Isabel ya estaba en su sexto mes de embarazo. Por eso la Iglesia celebra el nacimiento de San Juan el 24 de junio, seis meses antes de Navidad.',
    citation: 'Lucas 1,36',
  },
  {
    id: 'atr-6',
    category: 'Arte y Símbolos',
    question: 'En muchos países se abre la puerta de Belén a través de la «Puerta de la Humildad». ¿Por qué es tan bajita (1,20 m)?',
    options: [
      'Porque en el siglo I las personas medían un metro',
      'Para obligar a agacharse e impedir que entraran soldados a caballo',
      'Por un error de cálculo del arquitecto romano',
      'Para que solo pudieran entrar niños pequeños',
    ],
    correctIndex: 1,
    explanation:
      'En época otomana se redujo la entrada de la Basílica de la Natividad para evitar que entraran jinetes a caballo; hoy simboliza que ante el Niño de Belén todos debemos hacernos pequeños.',
  },
  {
    id: 'atr-7',
    category: 'Curiosidades Bíblicas',
    question: 'Según el Evangelio de Mateo, ¿cómo avisó Dios a los Magos para que no volvieran ante el rey Herodes?',
    options: [
      'Mediante un sueño nocturno',
      'Enviando a los pastores a avisarles',
      'Apagando la estrella de golpe',
      'Con una carta escrita por San José',
    ],
    correctIndex: 0,
    explanation:
      '«Avisados en sueños que no volvieran a Herodes, regresaron a su tierra por otro camino» (Mt 2,12). Quien se encuentra de verdad con Jesús, siempre vuelve por otro camino.',
    citation: 'Mateo 2,12',
  },
  {
    id: 'atr-8',
    category: 'Vocabulario Cristiano',
    question: '¿Qué día celebra la Iglesia Católica la solemnidad de la Anunciación del ángel Gabriel a María?',
    options: [
      'El 8 de diciembre',
      'El 25 de marzo (exactamente 9 meses antes del 25 de diciembre)',
      'El 15 de agosto',
      'El 24 de diciembre por la mañana',
    ],
    correctIndex: 1,
    explanation:
      '¡Las matemáticas litúrgicas cuadran al día! Del 25 de marzo (Anunciación y Encarnación) al 25 de diciembre (Nacimiento) pasan exactamente 9 meses.',
  },
];
