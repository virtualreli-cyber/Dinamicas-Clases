import type { BoomRound } from '../../types';

export const FAMILIA_BOOM_ROUNDS: BoomRound[] = [
  {
    id: 'fboom-1',
    category: 'Mitos de Papá Noel',
    question: '¿Qué afirmaciones históricas sobre Papá Noel / Santa Claus son VERDADERAS?',
    instruction: 'Corta los 3 cables verdaderos. ¡NO cortes el mito falso!',
    wires: [
      { id: 'w1', label: 'Su origen histórico es San Nicolás de Mira (siglo IV, actual Turquía)', color: 'blue', isTrap: false },
      { id: 'w2', label: 'El ilustrador Thomas Nast ya lo dibujó gordo y con barba en el siglo XIX', color: 'emerald', isTrap: false },
      { id: 'w3', label: 'Coca-Cola inventó su traje rojo desde cero en 1931 porque antes era siempre verde', color: 'red', isTrap: true },
      { id: 'w4', label: 'El poema «A Visit from St. Nicholas» (1823) popularizó sus ocho renos', color: 'amber', isTrap: false },
    ],
    explanation:
      '¡Falso que Coca-Cola inventara el traje rojo! Ya aparecía vestido de rojo en postales, revistas y portadas de Puck y Harper’s Weekly décadas antes. Haddon Sundblom (1931) solo fijó su versión más famosa.',
    citation: 'Historia cultural · s. XIX–XX',
  },
  {
    id: 'fboom-2',
    category: 'Calendario e Historia',
    question: '¿Qué hechos sobre el calendario y el año del nacimiento de Jesús son HISTÓRICAMENTE CIERTOS?',
    instruction: 'Corta los 3 datos ciertos y deja intacta la trampa.',
    wires: [
      { id: 'w1', label: 'En el calendario histórico no existe el año 0: se pasa del 1 a. C. al 1 d. C.', color: 'blue', isTrap: false },
      { id: 'w2', label: 'El monje Dionisio el Exiguo fijó la era cristiana en el siglo VI', color: 'amber', isTrap: false },
      { id: 'w3', label: 'Varias Iglesias ortodoxas celebran Navidad el 7 de enero por el calendario juliano', color: 'emerald', isTrap: false },
      { id: 'w4', label: 'Julio César decretó el 25 de diciembre como festivo en todo el Imperio romano', color: 'red', isTrap: true },
    ],
    explanation:
      'Julio César reformó el calendario (juliano), pero jamás decretó la Navidad cristiana (murió en el 44 a. C.). La celebración del 25 de diciembre se documenta en Roma a partir del siglo IV.',
    citation: 'Cronología histórica',
  },
  {
    id: 'fboom-3',
    category: 'Gastronomía Navideña',
    question: '¿Qué curiosidades sobre los dulces navideños españoles y europeos son VERDADERAS?',
    instruction: 'Corta las 3 verdades gastronómicas y evita el cable trampa.',
    wires: [
      { id: 'w1', label: 'El turrón de almendra y miel tiene claras raíces andalusíes y medievales en Levante', color: 'emerald', isTrap: false },
      { id: 'w2', label: 'El panettone nació en Milán y su masa fermentada tarda más de 24 horas', color: 'blue', isTrap: false },
      { id: 'w3', label: 'El roscón de Reyes hereda la costumbre romana de esconder un haba en tortas de invierno', color: 'amber', isTrap: false },
      { id: 'w4', label: 'Los polvorones se inventaron en Estepa en el siglo XX por un pastelero suizo', color: 'red', isTrap: true },
    ],
    explanation:
      'Los mantecados y polvorones de Estepa y Antequera se documentan en Andalucía ya desde el siglo XVI (gracias al excedente de cereal y manteca de cerdo), popularizándose industrialmente en el siglo XIX.',
    citation: 'Historia gastronómica de España',
  },
  {
    id: 'fboom-4',
    category: 'Cine de Navidad',
    question: '¿Qué datos sobre grandes clásicos del cine navideño son VERDADEROS?',
    instruction: 'Corta los 3 datos reales de cine y deja intacto el falso.',
    wires: [
      { id: 'w1', label: '«¡Qué bello es vivir!» (1946) fracasó en taquilla al estrenarse y se hizo mito por la TV', color: 'blue', isTrap: false },
      { id: 'w2', label: 'En «Solo en casa» (1990), Macaulay Culkin tenía solo 9 años al rodarla', color: 'amber', isTrap: false },
      { id: 'w3', label: '«Jungla de cristal» (Die Hard) transcurre entera durante una fiesta de Nochebuena', color: 'emerald', isTrap: false },
      { id: 'w4', label: '«Love Actually» ganó el Óscar a la Mejor Película en 2004', color: 'red', isTrap: true },
    ],
    explanation:
      '«Love Actually» (2003) es un clásico navideño indiscutible, pero ni siquiera estuvo nominada al Óscar a Mejor Película (ese año arrasó «El retorno del rey»).',
    citation: 'Historia del cine',
  },
  {
    id: 'fboom-5',
    category: 'Evangelios Apócrifos y Arte',
    question: '¿Qué elementos navideños famosos provienen de textos APÓCRIFOS o tradición tardía y NO de la Biblia?',
    instruction: 'Corta los 3 elementos que SÍ son añadidos posteriores. ¡NO cortes lo que sí sale en los Evangelios!',
    wires: [
      { id: 'w1', label: 'Los nombres Melchor, Gaspar y Baltasar', color: 'amber', isTrap: false },
      { id: 'w2', label: 'El buey y la mula junto al pesebre', color: 'blue', isTrap: false },
      { id: 'w3', label: 'El nacimiento dentro de una gruta (Protoevangelio de Santiago)', color: 'emerald', isTrap: false },
      { id: 'w4', label: 'La huida de la Sagrada Familia a Egipto por miedo a Herodes', color: 'red', isTrap: true },
    ],
    explanation:
      'La huida a Egipto SÍ está narrada explícitamente en el Evangelio canónico de San Mateo (Mt 2,13-15). En cambio, los nombres de los Magos, el buey/mula y la cueva vienen de textos apócrifos y tradición posterior.',
    citation: 'Mateo 2,13-15 · Protoevangelio de Santiago',
  },
  {
    id: 'fboom-6',
    category: 'Navidad en el Mundo',
    question: '¿Qué tradiciones navideñas insólitas del mundo existen DE VERDAD?',
    instruction: 'Corta las 3 tradiciones reales y evita la inventada.',
    wires: [
      { id: 'w1', label: 'En Japón millones de familias encargan pollo frito de KFC para Nochebuena', color: 'blue', isTrap: false },
      { id: 'w2', label: 'En Venezuela es tradición ir en patines a la misa de aguinaldos en Caracas', color: 'emerald', isTrap: false },
      { id: 'w3', label: 'En Noruega esconden las escobas en Nochebuena según una vieja superstición', color: 'amber', isTrap: false },
      { id: 'w4', label: 'En Alemania está prohibido por ley encender árboles de Navidad antes del 24 a las 20:00', color: 'red', isTrap: true },
    ],
    explanation:
      'Aunque en Alemania es costumbre tradicional decorar el árbol el propio 24 de diciembre, ¡no existe ninguna ley que lo prohíba! Lo de KFC en Japón nació de una campaña publicitaria en 1974 («Kurisumasu ni wa Kentakkii!»).',
    citation: 'Costumbres internacionales',
  },
  {
    id: 'fboom-7',
    category: 'Música Clásica y Villancicos',
    question: '¿Qué hechos sobre la música navideña más famosa de la historia son CIERTOS?',
    instruction: 'Corta las 3 verdades musicales y no toques la trampa.',
    wires: [
      { id: 'w1', label: '«Noche de Paz» se estrenó en 1818 en Austria acompañado solo de guitarra', color: 'amber', isTrap: false },
      { id: 'w2', label: '«Jingle Bells» se escribió originalmente para el Día de Acción de Gracias, no Navidad', color: 'blue', isTrap: false },
      { id: 'w3', label: '«El Mesías» de Händel se compuso en apenas 24 días y se estrenó en Dublín en 1742', color: 'emerald', isTrap: false },
      { id: 'w4', label: '«All I Want for Christmas Is You» de Mariah Carey se estrenó en el año 2005', color: 'red', isTrap: true },
    ],
    explanation:
      'El himno pop navideño de Mariah Carey se publicó en octubre de 1994 (en su álbum «Merry Christmas»), ¡más de una década antes de 2005!',
    citation: 'Historia de la música',
  },
  {
    id: 'fboom-8',
    category: 'Lotería y Fin de Año',
    question: '¿Qué datos sobre la Lotería de Navidad y Nochevieja en España son VERDADEROS?',
    instruction: 'Corta los 3 hechos ciertos y esquiva el error.',
    wires: [
      { id: 'w1', label: 'El primer Sorteo de Navidad se celebró en Cádiz en 1812', color: 'emerald', isTrap: false },
      { id: 'w2', label: 'Un excedente de uva en Alicante en 1909 ayudó a popularizar las 12 uvas en toda España', color: 'blue', isTrap: false },
      { id: 'w3', label: 'Las bolas del sorteo actual están hechas de madera de boj y pesan exactamente lo mismo', color: 'amber', isTrap: false },
      { id: 'w4', label: 'El sorteo se suspendió completamente durante toda la Guerra Civil española', color: 'red', isTrap: true },
    ],
    explanation:
      '¡Increíblemente nunca se suspendió! En 1938 hubo incluso DOS sorteos de Navidad el mismo día: uno en Barcelona (bando republicano) y otro en Burgos (bando sublevado).',
    citation: 'Historia contemporánea de España',
  },
];
