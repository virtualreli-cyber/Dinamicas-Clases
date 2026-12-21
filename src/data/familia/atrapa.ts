import type { AtrapaRound } from '../../types';

export const FAMILIA_ATRAPA_ROUNDS: AtrapaRound[] = [
  {
    id: 'fatr-1',
    category: 'Tradiciones del Mundo',
    question: '¿En qué país es costumbre navideña desde los años 70 hacer largas colas o reservar con semanas para cenar pollo frito de KFC en Nochebuena?',
    options: ['Corea del Sur', 'Japón', 'Australia', 'Canadá'],
    correctIndex: 1,
    explanation:
      'En 1974 KFC lanzó la campaña «Kentucky for Christmas» en Japón y tuvo tal éxito que hoy millones de familias japonesas cenan su cubo navideño el 24 de diciembre.',
  },
  {
    id: 'fatr-2',
    category: 'Costumbres Españolas',
    question: '¿Por qué se popularizó masivamente en toda España la tradición de comer 12 uvas en Nochevieja a partir de 1909?',
    options: [
      'Por una ley del rey Alfonso XIII para fomentar la agricultura',
      'Por un gran excedente de cosecha de uva en Alicante (Vinalopó) que los productores promocionaron como «uvas de la suerte»',
      'Por imitación directa de una película muda francesa',
      'Porque el reloj de la Puerta del Sol se inauguró exactamente en 1909',
    ],
    correctIndex: 1,
    explanation:
      'Aunque ya había precedentes en Madrid en la década de 1880, el enorme excedente de uva de 1909 en Levante impulsó una brillante campaña comercial que consolidó la tradición en todo el país.',
  },
  {
    id: 'fatr-3',
    category: 'Calendarios del Mundo',
    question: '¿Por qué millones de cristianos ortodoxos (en países como Rusia, Serbia o Georgia) celebran la Navidad el 7 de enero?',
    options: [
      'Porque la mezclan con la fiesta de los Reyes Magos',
      'Porque siguen el calendario juliano, que lleva 13 días de desfase respecto al gregoriano',
      'Por un acuerdo astronómico del siglo XX',
      'Porque el solsticio de invierno ocurre más tarde en el norte',
    ],
    correctIndex: 1,
    explanation:
      'Para ellos sigue siendo «25 de diciembre», pero en el calendario juliano antiguo, que actualmente cae el 7 de enero de nuestro calendario gregoriano.',
  },
  {
    id: 'fatr-4',
    category: 'Curiosidades de Música',
    question: '¿Cuál es el sencillo musical físico más vendido de toda la historia (más de 50 millones de copias), y además es una canción de Navidad?',
    options: [
      '«All I Want for Christmas Is You» (Mariah Carey)',
      '«White Christmas» (Bing Crosby, 1942)',
      '«Last Christmas» (Wham!)',
      '«Happy Xmas (War Is Over)» (John Lennon)',
    ],
    correctIndex: 1,
    explanation:
      '«White Christmas», compuesta por Irving Berlin e interpretada por Bing Crosby en 1942, sigue ostentando el récord Guinness como el single físico más vendido de la historia.',
  },
  {
    id: 'fatr-5',
    category: 'El Reloj de Fin de Año',
    question: '¿En qué ciudad española se fabricó el famoso reloj actual de la Puerta del Sol de Madrid (inaugurado en 1866)?',
    options: [
      'En Madrid',
      'En Londres (por el relojero leonés José Rodríguez Losada)',
      'En Ginebra (Suiza)',
      'En Toledo',
    ],
    correctIndex: 1,
    explanation:
      'José Rodríguez Losada, un extraordinario relojero originario de León exiliado en Londres, construyó la maquinaria en su taller londinense y la donó a Madrid en 1866.',
  },
  {
    id: 'fatr-6',
    category: 'Renos y Leyendas',
    question: '¿Dónde nació en 1939 el famoso reno de nariz roja «Rudolph»?',
    options: [
      'En un cuento folclórico noruego del siglo XVII',
      'En un folleto publicitario de unos grandes almacenes de Chicago (Montgomery Ward)',
      'En un cortometraje de Walt Disney',
      'En un villancico tradicional irlandés',
    ],
    correctIndex: 1,
    explanation:
      'El redactor publicitario Robert L. May inventó a Rudolph en 1939 para un cuadernillo de colorear que regalaban los almacenes Montgomery Ward a sus clientes en Navidad.',
  },
  {
    id: 'fatr-7',
    category: 'Belenismo en España',
    question: '¿Qué rey de España del siglo XVIII, llegado desde Nápoles, impulsó y puso de moda los grandes belenes napolitanos en España?',
    options: ['Felipe II', 'Carlos III', 'Fernando VII', 'Alfonso XII'],
    correctIndex: 1,
    explanation:
      'Carlos III encargó el célebre «Belén del Príncipe» para su hijo (el futuro Carlos IV) con cientos de figuras de artesanos napolitanos y españoles, extendiendo la tradición por todo el país.',
  },
  {
    id: 'fatr-8',
    category: 'Curiosidad Científica',
    question: '¿Qué gran científico inglés nació exactamente el día de Navidad (25 de diciembre de 1642, según el calendario juliano vigente entonces en Inglaterra)?',
    options: ['Albert Einstein', 'Isaac Newton', 'Charles Darwin', 'Galileo Galilei'],
    correctIndex: 1,
    explanation:
      'Isaac Newton nació en Woolsthorpe el 25 de diciembre de 1642 del calendario juliano (que correspondía al 4 de enero de 1643 en la Europa católica gregoriana).',
  },
];
