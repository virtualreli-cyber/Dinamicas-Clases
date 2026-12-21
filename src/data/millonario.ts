import type { MillonarioQuestion } from '../types';

export const MILLONARIO_QUESTIONS: MillonarioQuestion[] = [
  // --- NIVEL 1: MIRRA (100 pts) ---
  {
    id: 'mil-1',
    tier: 'mirra',
    points: 100,
    question: '¿Qué significa literalmente la palabra «Navidad» (del latín Nativitas)?',
    options: ['Regalo de invierno', 'Nacimiento', 'Estrella brillante', 'Reunión familiar'],
    correctIndex: 1,
    bibleHint: 'Proviene de la misma raíz latina que palabras como «natalidad» o «nativo».',
    explanation:
      '«Navidad» procede del latín Nativitas («nacimiento»), en referencia directa al nacimiento de Jesús en Belén.',
  },
  {
    id: 'mil-2',
    tier: 'mirra',
    points: 100,
    question: '¿Por qué tuvieron que viajar José y María desde Nazaret hasta Belén?',
    options: [
      'Para celebrar la Pascua',
      'Para huir de una tormenta',
      'Por un censo ordenado por el emperador César Augusto',
      'Porque José consiguió trabajo en el palacio de Herodes',
    ],
    correctIndex: 2,
    bibleHint: 'Lucas 2,1-4 explica que todo el Imperio romano debía empadronarse en la ciudad de origen de su familia.',
    explanation:
      'Al ser descendiente de la casa de David, José debía empadronarse en Belén, la ciudad de David.',
    citation: 'Lucas 2,1-5',
  },
  {
    id: 'mil-3',
    tier: 'mirra',
    points: 100,
    question: '¿Cuál es el significado del nombre «Jesús» (en hebreo Yeshúa)?',
    options: ['Rey poderoso', 'Dios salva', 'Hijo de la estrella', 'Pastor fiel'],
    correctIndex: 1,
    bibleHint: 'El ángel se lo explicó a José en sueños: «Le pondrás por nombre Jesús, porque él salvará a su pueblo…» (Mt 1,21).',
    explanation:
      'Yeshúa significa «Yahvé salva» o «Dios es salvación», expresando desde el nombre cuál será su misión.',
    citation: 'Mateo 1,21',
  },
  {
    id: 'mil-4',
    tier: 'mirra',
    points: 100,
    question: '¿Qué significa la palabra «Epifanía», nombre litúrgico del 6 de enero?',
    options: ['Cierre de fiestas', 'Manifestación o revelación', 'Viaje en camello', 'Regalo escondido'],
    correctIndex: 1,
    bibleHint: 'Viene del griego epipháneia: darse a conocer, mostrarse a todos los pueblos.',
    explanation:
      'La Epifanía celebra que Jesús se manifiesta no solo al pueblo de Israel, sino a todas las naciones, representadas en los Magos de Oriente.',
    citation: 'Mateo 2,1-12',
  },
  {
    id: 'mil-5',
    tier: 'mirra',
    points: 100,
    question: '¿Cómo se llama la famosa misa tradicional de la medianoche del 24 de diciembre?',
    options: ['Misa del Alba', 'Misa del Gallo', 'Misa de la Estrella', 'Misa de los Pastores'],
    correctIndex: 1,
    bibleHint: 'Su nombre popular recuerda al ave que, según una leyenda antigua, cantó al amanecer anunciando el nacimiento de Jesús.',
    explanation:
      'Se conoce como «Misa del Gallo» (Ad galli cantum) porque originalmente se celebraba cerca del primer canto del gallo, anunciando el nuevo día de salvación.',
  },

  // --- NIVEL 2: INCIENSO (250 pts) ---
  {
    id: 'mil-6',
    tier: 'incienso',
    points: 250,
    question: '¿A qué país huyeron José y María con el Niño Jesús para salvarlo de la persecución de Herodes?',
    options: ['Grecia', 'Babilonia', 'Egipto', 'Siria'],
    correctIndex: 2,
    bibleHint: 'Mateo cita al profeta Oseas: «De Egipto llamé a mi hijo» (Mt 2,15).',
    explanation:
      'La Sagrada Familia vivió la experiencia de ser refugiados en Egipto hasta la muerte de Herodes el Grande.',
    citation: 'Mateo 2,13-15',
  },
  {
    id: 'mil-7',
    tier: 'incienso',
    points: 250,
    question: '¿Qué profeta del Antiguo Testamento anunció siglos antes que el Mesías nacería en la pequeña Belén?',
    options: ['Miqueas', 'Jonás', 'Daniel', 'Amós'],
    correctIndex: 0,
    bibleHint: 'Los escribas de Herodes citaron su libro (Miq 5,1): «Y tú, Belén de Efrata, la más pequeña entre los clanes de Judá…».',
    explanation:
      'El profeta Miqueas (siglo VIII a. C.) señaló a Belén como lugar de origen del futuro pastor y rey de Israel.',
    citation: 'Miqueas 5,1 · Mateo 2,5-6',
  },
  {
    id: 'mil-8',
    tier: 'incienso',
    points: 250,
    question: '¿Quién fue el personaje histórico real que inspiró la figura de Santa Claus / Papá Noel?',
    options: [
      'San Patricio de Irlanda',
      'San Nicolás de Bari (obispo de Mira)',
      'San Agustín de Hipona',
      'San Martín de Porres',
    ],
    correctIndex: 1,
    bibleHint: 'Fue un obispo del siglo IV en la actual Turquía, famoso por ayudar en secreto a familias pobres dejando monedas de oro.',
    explanation:
      'San Nicolás (en neerlandés Sinterklaas → Santa Claus) era célebre por su generosidad anónima con niños y familias necesitadas.',
  },
  {
    id: 'mil-9',
    tier: 'incienso',
    points: 250,
    question: 'En los regalos de los Magos, ¿qué simbolizaba específicamente la MIRRA?',
    options: [
      'La riqueza material de Oriente',
      'La condición humana y futura muerte de Jesús',
      'El poder militar del Mesías',
      'La sabiduría astronómica de los Magos',
    ],
    correctIndex: 1,
    bibleHint: 'En el mundo antiguo era una resina aromática valiosa que se empleaba para ungir y embalsamar cuerpos.',
    explanation:
      'Junto al oro (realeza) y el incienso (divinidad), la mirra anticipa que Jesús es verdaderamente humano y entregará su vida.',
    citation: 'Mateo 2,11 · Juan 19,39',
  },
  {
    id: 'mil-10',
    tier: 'incienso',
    points: 250,
    question: '¿Quiénes fueron los dos ancianos que reconocieron a Jesús como el Mesías cuando fue presentado en el Templo?',
    options: [
      'Zacarías e Isabel',
      'Simeón y la profetisa Ana',
      'Joaquín y Marta',
      'Nicodemo y Lázaro',
    ],
    correctIndex: 1,
    bibleHint: 'Lucas 2,25-38 relata que el anciano tomó al Niño en brazos y proclamó el cántico «Ahora, Señor, puedes dejar a tu siervo irse en paz».',
    explanation:
      'Simeón y la anciana profetisa Ana representan la esperanza fiel de todo el pueblo de Israel que aguardaba al Salvador.',
    citation: 'Lucas 2,25-38',
  },

  // --- NIVEL 3: ORO (500 pts) ---
  {
    id: 'mil-11',
    tier: 'oro',
    points: 500,
    question: 'Según los historiadores modernos, ¿por qué se calcula que Jesús nació en realidad entre los años 6 y 4 a. C.?',
    options: [
      'Porque el rey Herodes el Grande murió en el año 4 a. C.',
      'Porque el calendario romano no tenía el mes de diciembre',
      'Porque el cometa Halley pasó exactamente en el año 0',
      'Porque el Templo de Jerusalén fue destruido en el año 4 a. C.',
    ],
    correctIndex: 0,
    bibleHint: 'Mateo afirma que Jesús nació «en tiempos del rey Herodes», y el monje Dionisio el Exiguo cometió un pequeño desfase al calcular la era cristiana en el s. VI.',
    explanation:
      'En el siglo VI, Dionisio el Exiguo creó el sistema «antes/después de Cristo» con un error de unos 4–6 años respecto a la fecha real de la muerte de Herodes (4 a. C.).',
  },
  {
    id: 'mil-12',
    tier: 'oro',
    points: 500,
    question: '¿De dónde procede originalmente la palabra «villancico»?',
    options: [
      'De las canciones sobre los «villanos» o enemigos de Herodes',
      'De las canciones populares que cantaban los habitantes de las «villas» medievales',
      'De un instrumento llamado «villa» usado en Belén',
      'De un poema latino escrito por San Lucas',
    ],
    correctIndex: 1,
    bibleHint: 'Al principio ni siquiera eran solo navideños: eran cantos populares de los pueblos («villas») en la Península Ibérica.',
    explanation:
      'A partir de los siglos XV y XVI, la Iglesia aprovechó la popularidad de estos cantos de las «villas» para crear letras navideñas alegres y cercanas al pueblo.',
  },
  {
    id: 'mil-13',
    tier: 'oro',
    points: 500,
    question: '¿Cómo se llama el cántico de alegría que pronuncia María cuando visita a su prima Isabel?',
    options: ['Benedictus', 'Magníficat', 'Nunc Dimittis', 'Te Deum'],
    correctIndex: 1,
    bibleHint: 'Toma su nombre de la primera palabra en latín: «Proclama mi alma la grandeza del Señor…» (Lc 1,46).',
    explanation:
      'El Magníficat es uno de los poemas más revolucionarios del Nuevo Testamento: canta a un Dios que mira la humildad de los sencillos.',
    citation: 'Lucas 1,46-55',
  },
  {
    id: 'mil-14',
    tier: 'oro',
    points: 500,
    question: '¿Qué basílica milenaria de Belén, construida originalmente en el siglo IV, señala la gruta del nacimiento de Jesús?',
    options: [
      'Basílica del Santo Sepulcro',
      'Basílica de la Natividad',
      'Basílica de la Anunciación',
      'Basílica de la Transfiguración',
    ],
    correctIndex: 1,
    bibleHint: 'Fue mandada edificar por el emperador Constantino y su madre Santa Elena hacia el año 326, y tiene una famosa «Puerta de la Humildad» muy bajita.',
    explanation:
      'La Basílica de la Natividad es una de las iglesias cristianas en uso continuo más antiguas del mundo. Su entrada se redujo para que todos deban inclinarse al entrar.',
  },
  {
    id: 'mil-15',
    tier: 'oro',
    points: 500,
    question: 'En la tradición artística, ¿qué pintor italiano del siglo XIV pintó la estrella de Belén inspirándose en el paso del cometa Halley (1301)?',
    options: ['Giotto di Bondone', 'Diego Velázquez', 'Francisco de Goya', 'Pablo Picasso'],
    correctIndex: 0,
    bibleHint: 'Lo pintó en los frescos de la Capilla de los Scrovegni (Padua), creando la imagen icónica de la «estrella con cola».',
    explanation:
      'Giotto observó el cometa Halley en 1301 y lo plasmó en su «Adoración de los Magos» (c. 1305); por eso hoy casi siempre dibujamos la estrella de Belén como un cometa.',
  },
];
