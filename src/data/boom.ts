import type { BoomRound } from '../types';

export const BOOM_ROUNDS: BoomRound[] = [
  {
    id: 'boom-1',
    category: 'Mitos vs. Evangelio',
    question: '¿Qué elementos SÍ aparecen mencionados explícitamente en los Evangelios del nacimiento de Jesús?',
    instruction: 'Corta los 3 cables que SÍ salen en la Biblia. ¡NO cortes el mito añadido después!',
    wires: [
      { id: 'w1', label: 'Un pesebre y pañales', color: 'blue', isTrap: false },
      { id: 'w2', label: 'El buey y la mula', color: 'red', isTrap: true },
      { id: 'w3', label: 'Un coro de ángeles y pastores', color: 'emerald', isTrap: false },
      { id: 'w4', label: 'Una estrella vista desde Oriente', color: 'amber', isTrap: false },
    ],
    explanation:
      '¡Ni el buey ni la mula aparecen en los Evangelios! Entraron en la tradición a partir del profeta Isaías (Is 1,3: «El buey conoce a su amo y el asno el pesebre de su dueño») y de textos apócrifos como el Evangelio del Pseudo-Mateo.',
    citation: 'Lc 2,7-14 · Mt 2,2 · Is 1,3',
  },
  {
    id: 'boom-2',
    category: 'Los Magos de Oriente',
    question: '¿Qué afirmaciones sobre los Magos de Oriente SÍ están escritas en el Evangelio de Mateo?',
    instruction: 'Corta los 3 datos bíblicos reales. ¡Deja intacto el dato que inventó la tradición posterior!',
    wires: [
      { id: 'w1', label: 'Llegaron desde Oriente siguiendo una estrella', color: 'amber', isTrap: false },
      { id: 'w2', label: 'Preguntaron en Jerusalén al rey Herodes', color: 'blue', isTrap: false },
      { id: 'w3', label: 'Se llamaban Melchor, Gaspar y Baltasar', color: 'emerald', isTrap: true },
      { id: 'w4', label: 'Ofrecieron oro, incienso y mirra', color: 'red', isTrap: false },
    ],
    explanation:
      'San Mateo nunca dice cuántos Magos eran ni sus nombres. Se supuso que eran tres por los tres regalos, y los nombres Melchor, Gaspar y Baltasar se popularizaron siglos después (s. VI–VIII, como en los mosaicos de Rávena).',
    citation: 'Mt 2,1-12',
  },
  {
    id: 'boom-3',
    category: 'Los Evangelistas',
    question: '¿Qué afirmaciones sobre los relatos de la infancia de Jesús en los cuatro Evangelios son VERDADERAS?',
    instruction: 'Corta las 3 afirmaciones verdaderas y evita el cable falso.',
    wires: [
      { id: 'w1', label: 'Solo Mateo y Lucas narran el nacimiento de Jesús', color: 'blue', isTrap: false },
      { id: 'w2', label: 'Marcos empieza directamente con Jesús ya adulto', color: 'emerald', isTrap: false },
      { id: 'w3', label: 'Lucas es quien cuenta la Anunciación y los pastores', color: 'amber', isTrap: false },
      { id: 'w4', label: 'Juan describe con detalle el portal y los reyes', color: 'red', isTrap: true },
    ],
    explanation:
      'El Evangelio de Juan no relata escenas del portal: abre con un himno teológico grandioso («En el principio existía la Palabra… y la Palabra se hizo carne», Jn 1,14).',
    citation: 'Jn 1,1-14 · Mc 1,1-9',
  },
  {
    id: 'boom-4',
    category: 'Historia de la Navidad',
    question: '¿Cuáles de estos hechos sobre la fecha del 25 de diciembre son HISTÓRICAMENTE CIERTOS?',
    instruction: 'Corta los 3 cables verdaderos y no toques la trampa.',
    wires: [
      { id: 'w1', label: 'Los Evangelios no indican ni el día ni el mes exacto', color: 'emerald', isTrap: false },
      { id: 'w2', label: 'En el siglo IV ya se celebraba en Roma el 25 de diciembre', color: 'blue', isTrap: false },
      { id: 'w3', label: 'Coincide simbólicamente con el solsticio y «Cristo, Sol de Justicia»', color: 'amber', isTrap: false },
      { id: 'w4', label: 'El Evangelio de Lucas confirma que nevaba el 25 de diciembre', color: 'red', isTrap: true },
    ],
    explanation:
      'El Evangelio no da fecha exacta (incluso menciona pastores al raso por la noche). La Iglesia eligió el 25 de diciembre en el s. IV para celebrar a Jesús como la verdadera Luz que vence a las tinieblas tras el solsticio de invierno.',
    citation: 'Lc 2,8 · Tradición litúrgica s. IV',
  },
  {
    id: 'boom-5',
    category: 'Geografía Bíblica',
    question: '¿Qué lugares SÍ formaron parte del mapa real de la infancia de Jesús según los Evangelios?',
    instruction: 'Corta los 3 lugares que SÍ visitó la Sagrada Familia. ¡Evita el intruso!',
    wires: [
      { id: 'w1', label: 'Belén de Judea (nacimiento)', color: 'blue', isTrap: false },
      { id: 'w2', label: 'Egipto (refugio huyendo de Herodes)', color: 'amber', isTrap: false },
      { id: 'w3', label: 'Nazaret de Galilea (donde creció)', color: 'emerald', isTrap: false },
      { id: 'w4', label: 'Roma (donde fue empadronado)', color: 'red', isTrap: true },
    ],
    explanation:
      'Jesús nunca estuvo en Roma. Aunque el censo fue ordenado por el emperador romano César Augusto, cada familia debía empadronarse en la ciudad de sus antepasados: en el caso de José, Belén.',
    citation: 'Mt 2,13-23 · Lc 2,1-5',
  },
  {
    id: 'boom-6',
    category: 'El Belén y sus Orígenes',
    question: '¿Qué datos sobre el origen del belén navideño son VERDADEROS?',
    instruction: 'Corta los 3 cables ciertos y deja intacto el falso.',
    wires: [
      { id: 'w1', label: 'San Francisco de Asís montó el primer belén viviente en 1223', color: 'amber', isTrap: false },
      { id: 'w2', label: 'Ocurrió en una gruta del pueblo italiano de Greccio', color: 'emerald', isTrap: false },
      { id: 'w3', label: 'El rey Carlos III impulsó la tradición belenista en España', color: 'blue', isTrap: false },
      { id: 'w4', label: 'Los primeros cristianos ya compraban figuras de plástico en Roma', color: 'red', isTrap: true },
    ],
    explanation:
      'San Francisco creó el primer pesebre viviente en 1223 en Greccio. Más tarde, en el siglo XVIII, el rey Carlos III (que venía de Nápoles) popularizó los belenes de figuras en toda España.',
    citation: 'Biografía de Tomás de Celano (1228)',
  },
  {
    id: 'boom-7',
    category: 'Símbolos del Adviento',
    question: '¿Qué afirmaciones sobre el tiempo de Adviento son CORRECTAS?',
    instruction: 'Corta los 3 cables correctos y no cortes el error litúrgico.',
    wires: [
      { id: 'w1', label: '«Adviento» viene del latín y significa «venida»', color: 'blue', isTrap: false },
      { id: 'w2', label: 'Tiene 4 domingos previos a la Navidad', color: 'emerald', isTrap: false },
      { id: 'w3', label: 'El color litúrgico principal es el morado (espera)', color: 'amber', isTrap: false },
      { id: 'w4', label: 'Se celebra en el mes de enero después de Reyes', color: 'red', isTrap: true },
    ],
    explanation:
      'El Adviento abre el Año Litúrgico cuatro domingos antes de Navidad y prepara el corazón para celebrar el nacimiento de Jesús. En enero celebramos la Epifanía y el Bautismo del Señor.',
    citation: 'Calendario Litúrgico Católico',
  },
  {
    id: 'boom-8',
    category: 'Tradiciones del Mundo',
    question: '¿Qué curiosidades sobre el origen cristiano de tradiciones navideñas son REALES?',
    instruction: 'Corta las 3 verdades históricas y esquiva el mito.',
    wires: [
      { id: 'w1', label: 'Papá Noel nace de San Nicolás, obispo cristiano del s. IV', color: 'emerald', isTrap: false },
      { id: 'w2', label: 'San Nicolás vivía en Mira (actual Turquía), no en el Polo Norte', color: 'blue', isTrap: false },
      { id: 'w3', label: 'El árbol de Navidad se popularizó en el norte de Europa en el s. XVI', color: 'amber', isTrap: false },
      { id: 'w4', label: 'El roscón de Reyes fue inventado en Belén por el rey Baltasar', color: 'red', isTrap: true },
    ],
    explanation:
      'El roscón de Reyes tiene sus raíces en las tortas romanas de invierno con un haba dentro (Saturnales) que la cultura cristiana europea adaptó en la Edad Media para la fiesta de la Epifanía.',
    citation: 'Historia de las tradiciones europeas',
  },
];
