import type { MillonarioQuestion } from '../../types';

export const FAMILIA_MILLONARIO_QUESTIONS: MillonarioQuestion[] = [
  // --- NIVEL 1 (100 pts) ---
  {
    id: 'fmil-1',
    tier: 'mirra',
    points: 100,
    question: '¿De qué madera están fabricadas tradicionalmente las bolas de los bombos de la Lotería de Navidad?',
    options: ['Roble americano', 'Madera de boj', 'Pino gallego', 'Ébano africano'],
    correctIndex: 1,
    bibleHint: 'Es una madera muy dura, densa y resistente al desgaste para que todas pesen exactamente 3 gramos.',
    explanation:
      'Las 100.000 bolas de números y las de premios se tallan en madera de boj y los números se graban con láser para que la tinta no altere su peso.',
  },
  {
    id: 'fmil-2',
    tier: 'mirra',
    points: 100,
    question: '¿De qué país procede originalmente la flor de Pascua (Poinsettia o Euphorbia pulcherrima)?',
    options: ['Noruega', 'México', 'Italia', 'Egipto'],
    correctIndex: 1,
    bibleHint: 'Los aztecas la llamaban cuetlaxóchitl y el embajador Joel Roberts Poinsett la llevó a EE. UU. en el siglo XIX.',
    explanation:
      'Originaria de México y Centroamérica, sus «pétalos» rojos son en realidad hojas modificadas llamadas brácteas.',
  },
  {
    id: 'fmil-3',
    tier: 'mirra',
    points: 100,
    question: '¿En qué ciudad italiana nació el tradicional Panettone navideño?',
    options: ['Nápoles', 'Milán', 'Venecia', 'Bolonia'],
    correctIndex: 1,
    bibleHint: 'La leyenda lo vincula a un joven pinche de cocina llamado Toni en la corte de Ludovico el Moro.',
    explanation:
      'El «pan de Toni» (panettone) es el gran símbolo gastronómico de Milán, elaborado con masa madre, mantequilla, pasas y corteza de naranja confitada.',
  },
  {
    id: 'fmil-4',
    tier: 'mirra',
    points: 100,
    question: '¿Cómo se llama el célebre personaje del folclore italiano que trae dulces o carbón la noche del 5 de enero?',
    options: ['La Befana', 'La Nonna Rosa', 'Doña Epifanía', 'La Bambina'],
    correctIndex: 0,
    bibleHint: 'Su nombre es precisamente una deformación popular de la palabra «Epifanía».',
    explanation:
      'Según la leyenda italiana, los Magos le pidieron indicaciones hacia Belén y ella se arrepintió de no haberlos acompañado; desde entonces reparte dulces cada noche de Reyes.',
  },
  {
    id: 'fmil-5',
    tier: 'mirra',
    points: 100,
    question: '¿Qué famoso villancico internacional fue la primera canción emitida desde el espacio por astronautas en 1965?',
    options: ['Noche de Paz', 'Jingle Bells', 'Blanca Navidad', 'Adeste Fideles'],
    correctIndex: 1,
    bibleHint: 'La tocaron con una armónica y unos cascabeles de contrabando a bordo de la nave Gemini 6.',
    explanation:
      'El 16 de diciembre de 1965, los astronautas Wally Schirra y Tom Stafford bromearon con el control de Houston diciendo que veían un «trineo polar» y tocaron «Jingle Bells».',
  },

  // --- NIVEL 2 (250 pts) ---
  {
    id: 'fmil-6',
    tier: 'incienso',
    points: 250,
    question: '¿Por qué motivo se estrenó «Noche de Paz» (1818) acompañado de guitarra en lugar de órgano?',
    options: [
      'Porque el órgano de la iglesia de Oberndorf estaba estropeado y oxidado',
      'Porque el párroco prohibió los órganos en Adviento',
      'Porque se compuso para una gira callejera',
      'Porque en Austria no existían órganos de tubos',
    ],
    correctIndex: 0,
    bibleHint: 'La humedad del río Salzach había dejado inservibles los fuelles del órgano justo antes de la Misa del Gallo.',
    explanation:
      'El sacerdote Joseph Mohr pidió a su amigo organista Franz Xaver Gruber una melodía rápida para dos voces y guitarra el mismo 24 de diciembre de 1818.',
  },
  {
    id: 'fmil-7',
    tier: 'incienso',
    points: 250,
    question: '¿Qué gran pintor barroco español pintó una célebre «Adoración de los Reyes Magos» en 1619 con apenas 20 años?',
    options: ['Francisco de Goya', 'Diego Velázquez', 'El Greco', 'Bartolomé Esteban Murillo'],
    correctIndex: 1,
    bibleHint: 'Se conserva en el Museo del Prado y se cree que usó a su propia mujer, hija y suegro como modelos.',
    explanation:
      'Es una de las grandes joyas tempranas de Velázquez en su etapa sevillana, donde ya brilla su dominio magistral de la luz tenebrista y los retratos.',
  },
  {
    id: 'fmil-8',
    tier: 'incienso',
    points: 250,
    question: '¿Cuál es el nombre de la región de Finlandia donde se encuentra Rovaniemi, la «casa oficial» de Papá Noel?',
    options: ['Carelia', 'Laponia', 'Svalbard', 'Jutlandia'],
    correctIndex: 1,
    bibleHint: 'Está situada justo sobre la línea del Círculo Polar Ártico.',
    explanation:
      'Rovaniemi, capital de la Laponia finlandesa, recibe cientos de miles de cartas navideñas cada año de niños de todo el planeta.',
  },
  {
    id: 'fmil-9',
    tier: 'incienso',
    points: 250,
    question: 'En el siglo XVII, ¿en qué país llegó a estar legalmente PROHIBIDO celebrar la Navidad durante unos años?',
    options: ['Italia', 'Inglaterra (bajo Oliver Cromwell y los puritanos)', 'España', 'Austria'],
    correctIndex: 1,
    bibleHint: 'Entre 1647 y 1660, el Parlamento puritano consideró la fiesta demasiado bulliciosa y contraria a su austeridad.',
    explanation:
      'El Parlamento inglés abolió la celebración de Navidad en 1647 y ordenó mantener las tiendas abiertas el 25 de diciembre hasta la Restauración de Carlos II en 1660.',
  },
  {
    id: 'fmil-10',
    tier: 'incienso',
    points: 250,
    question: '¿Qué ciudad europea celebra desde 1434 el «Striezelmarkt», considerado el mercado navideño documentado más antiguo?',
    options: ['Viena', 'Dresde', 'Estrasburgo', 'Praga'],
    correctIndex: 1,
    bibleHint: 'Está en el este de Alemania y da nombre al famoso pan dulce navideño Stollen (Striezel).',
    explanation:
      'El Striezelmarkt de Dresde se autorizó en 1434 como mercado de un día previo a Nochebuena y hoy sigue siendo uno de los más emblemáticos de Europa.',
  },

  // --- NIVEL 3 (500 pts) ---
  {
    id: 'fmil-11',
    tier: 'oro',
    points: 500,
    question: '¿En qué siglo y qué concilio ecuménico definió solemnemente a María como «Theotokos» (Madre de Dios)?',
    options: [
      'Concilio de Nicea (año 325)',
      'Concilio de Éfeso (año 431)',
      'Concilio de Trento (año 1545)',
      'Concilio de Calcedonia (año 451)',
    ],
    correctIndex: 1,
    bibleHint: 'Se celebró en la ciudad de Éfeso (actual Turquía) en el siglo V para afirmar la unidad de Dios y hombre en Jesús.',
    explanation:
      'El Concilio de Éfeso (431) proclamó a María «Theotokos» para reafirmar que el Niño nacido en Belén es verdaderamente Dios y verdaderamente hombre en una sola persona.',
  },
  {
    id: 'fmil-12',
    tier: 'oro',
    points: 500,
    question: '¿Quién fue el escritor estadounidense del siglo XIX que ayudó a crear la imagen moderna del reno y el trineo en el poema de 1823?',
    options: ['Edgar Allan Poe', 'Clement Clarke Moore', 'Mark Twain', 'Herman Melville'],
    correctIndex: 1,
    bibleHint: 'Escribió «A Visit from St. Nicholas» (conocido como «Twas the Night Before Christmas») para sus hijos.',
    explanation:
      'Ese poema bautizó a los ocho renos clásicos (Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner y Blitzen). Rudolph se añadiría mucho más tarde, en 1939.',
  },
  {
    id: 'fmil-13',
    tier: 'oro',
    points: 500,
    question: '¿Qué obra monumental de Georg Friedrich Händel, hoy icono navideño, fue concebida originalmente para la época de PASCUA?',
    options: ['Música acuática', 'El Mesías (Messiah)', 'Música para los reales fuegos de artificio', 'Rinaldo'],
    correctIndex: 1,
    bibleHint: 'Se estrenó en Dublín el 13 de abril de 1742 en un concierto benéfico para hospitales y presos por deudas.',
    explanation:
      'Aunque hoy la asociamos inseparablemente a diciembre, «El Mesías» recorre toda la vida, muerte y resurrección de Jesús y se estrenó en primavera.',
  },
  {
    id: 'fmil-14',
    tier: 'oro',
    points: 500,
    question: '¿Qué emperador romano del siglo III instauró en el año 274 la fiesta del «Sol Invictus» el 25 de diciembre?',
    options: ['César Augusto', 'Nerón', 'Aureliano', 'Trajano'],
    correctIndex: 2,
    bibleHint: 'Gobernó entre 270 y 275 y erigió un gran templo al Sol Invicto en Roma.',
    explanation:
      'Los cristianos resignificaron el simbolismo solar del solsticio de invierno: para ellos el verdadero Sol que nunca se apaga es Cristo, «Sol de Justicia» (Mal 3,20).',
  },
  {
    id: 'fmil-15',
    tier: 'oro',
    points: 500,
    question: '¿Qué historiador judío-romano del siglo I es nuestra principal fuente extrabíblica sobre el reinado y muerte de Herodes el Grande?',
    options: ['Tácito', 'Flavio Josefo', 'Plinio el Joven', 'Heródoto'],
    correctIndex: 1,
    bibleHint: 'Escribió «Antigüedades judías» y «La guerra de los judíos» hacia finales del siglo I.',
    explanation:
      'Gracias al relato de Flavio Josefo (que menciona un eclipse lunar poco antes de la muerte de Herodes), los historiadores datan el fallecimiento de Herodes en el 4 a. C.',
  },
];
