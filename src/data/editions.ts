import type { EditionBundle, EditionId } from '../types';
import {
  DEFAULT_TEAMS,
  GALA_TAKEAWAYS,
  GAMES_META,
  TEAM_PRESETS,
  TIEBREAKER_QUESTIONS,
} from './gamesMeta';
import { BOOM_ROUNDS } from './boom';
import { RULETA_PANELS } from './ruleta';
import { MILLONARIO_QUESTIONS } from './millonario';
import { ATRAPA_ROUNDS } from './atrapa';
import { LETRAS_ROUNDS } from './letras';
import { ROSCO_SETS } from './rosco';

import {
  FAMILIA_DEFAULT_TEAMS,
  FAMILIA_GAMES_META,
  FAMILIA_TAKEAWAYS,
  FAMILIA_TEAM_PRESETS,
  FAMILIA_TIEBREAKERS,
} from './familia/meta';
import { FAMILIA_BOOM_ROUNDS } from './familia/boom';
import { FAMILIA_RULETA_PANELS } from './familia/ruleta';
import { FAMILIA_MILLONARIO_QUESTIONS } from './familia/millonario';
import { FAMILIA_ATRAPA_ROUNDS } from './familia/atrapa';
import { FAMILIA_LETRAS_ROUNDS } from './familia/letras';
import { FAMILIA_ROSCO_SETS } from './familia/rosco';

export const EDITIONS: Record<EditionId, EditionBundle> = {
  clase: {
    id: 'clase',
    badge: 'Edición Clase · Alumnos',
    title: 'ESTUDIO BELÉN TV',
    subtitle: 'Especial Navidad · Clase de Religión',
    heroTag: 'Edición Clase · Alumnos ESO y Bachillerato · 50–55 min',
    heroHeading: '¡Bienvenidos a ',
    heroAccent: 'ESTUDIO BELÉN TV',
    heroDescription:
      'Seis pruebas inspiradas en los mejores concursos de la tele para descubrir el verdadero sentido de la Navidad, desmontar mitos sobre Belén y competir por equipos en clase.',
    galaTakeawaysTitle: '4 claves que nos llevamos hoy sobre la Navidad',
    teamPresets: TEAM_PRESETS,
    defaultTeams: DEFAULT_TEAMS,
    gamesMeta: GAMES_META,
    boomRounds: BOOM_ROUNDS,
    ruletaPanels: RULETA_PANELS,
    millonarioQuestions: MILLONARIO_QUESTIONS,
    atrapaRounds: ATRAPA_ROUNDS,
    letrasRounds: LETRAS_ROUNDS,
    roscoSets: ROSCO_SETS,
    tiebreakers: TIEBREAKER_QUESTIONS,
    galaTakeaways: GALA_TAKEAWAYS,
  },
  familia: {
    id: 'familia',
    badge: 'Edición Familia · Adultos',
    title: 'NOCHEBUENA EN DIRECTO',
    subtitle: 'Especial Adultos y Sobremesa Familiar',
    heroTag: 'Edición Familia & Adultos · Cultura, Historia, Cine y Sobremesa',
    heroHeading: '¡Bienvenidos a ',
    heroAccent: 'NOCHEBUENA EN DIRECTO',
    heroDescription:
      'Una edición completamente independiente diseñada para adultos y sobremesas en familia: mitos históricos, cine navideño, arte, gastronomía, tradiciones del mundo y un Rosco para dos equipos.',
    galaTakeawaysTitle: '4 brindis y curiosidades que deja esta sobremesa',
    teamPresets: FAMILIA_TEAM_PRESETS,
    defaultTeams: FAMILIA_DEFAULT_TEAMS,
    gamesMeta: FAMILIA_GAMES_META,
    boomRounds: FAMILIA_BOOM_ROUNDS,
    ruletaPanels: FAMILIA_RULETA_PANELS,
    millonarioQuestions: FAMILIA_MILLONARIO_QUESTIONS,
    atrapaRounds: FAMILIA_ATRAPA_ROUNDS,
    letrasRounds: FAMILIA_LETRAS_ROUNDS,
    roscoSets: FAMILIA_ROSCO_SETS,
    tiebreakers: FAMILIA_TIEBREAKERS,
    galaTakeaways: FAMILIA_TAKEAWAYS,
  },
};
