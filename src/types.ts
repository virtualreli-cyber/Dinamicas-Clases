export type EditionId = 'clase' | 'familia';

export type GameId = 'home' | 'boom' | 'ruleta' | 'millonario' | 'atrapa' | 'letras' | 'rosco' | 'gala';

export interface EditionBundle {
  id: EditionId;
  badge: string;
  title: string;
  subtitle: string;
  heroTag: string;
  heroHeading: string;
  heroAccent: string;
  heroDescription: string;
  galaTakeawaysTitle: string;
  teamPresets: Array<{ name: string; color: string; emoji: string }>;
  defaultTeams: Team[];
  gamesMeta: GameMeta[];
  boomRounds: BoomRound[];
  ruletaPanels: RuletaPanel[];
  millonarioQuestions: MillonarioQuestion[];
  atrapaRounds: AtrapaRound[];
  letrasRounds: LetrasRound[];
  roscoSets: [RoscoSet, RoscoSet];
  tiebreakers: TiebreakerQuestion[];
  galaTakeaways: Array<{ title: string; text: string }>;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  emoji: string;
  score: number;
}

export interface GameMeta {
  id: Exclude<GameId, 'home' | 'gala'>;
  order: number;
  title: string;
  subtitle: string;
  tvShow: string;
  duration: string;
  accent: string;
  badge: string;
  description: string;
}

/* --- PRUEBA 1: ¡BOOM! --- */
export interface BoomWire {
  id: string;
  label: string;
  color: 'red' | 'blue' | 'emerald' | 'amber';
  isTrap: boolean; // True = el cable que EXPLOTA (el mito/intruso que NO debes cortar)
}

export interface BoomRound {
  id: string;
  category: string;
  question: string;
  instruction: string;
  wires: [BoomWire, BoomWire, BoomWire, BoomWire];
  explanation: string;
  citation?: string;
}

/* --- PRUEBA 2: LA RULETA DE LA ESTRELLA --- */
export interface RuletaPanel {
  id: string;
  category: string;
  phrase: string; // Uppercase Spanish phrase (with accents handled smoothly)
  hint: string;
  explanation: string;
  citation?: string;
}

/* --- PRUEBA 3: ¿QUIÉN QUIERE SER REY MAGO? --- */
export type MillonarioTier = 'mirra' | 'incienso' | 'oro';

export interface MillonarioQuestion {
  id: string;
  tier: MillonarioTier;
  points: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  bibleHint: string;
  explanation: string;
  citation?: string;
}

/* --- PRUEBA 4: ATRAPA EL TESORO DE ORIENTE --- */
export interface AtrapaRound {
  id: string;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  citation?: string;
}

/* --- PRUEBA 5: CIFRAS Y LETRAS (LETRAS DESORDENADAS) --- */
export type LetrasTier = 'facil' | 'medio' | 'dificil';

export interface LetrasRound {
  id: string;
  tier: LetrasTier;
  points: number;
  category: string;
  word: string;
  clue: string;
  sampleSubwords?: string[];
  explanation: string;
  citation?: string;
}

/* --- PRUEBA 6: EL ROSCO DE PASAPALABRA --- */
export interface RoscoItem {
  letter: string; // A..Z including Ñ (25 letters)
  mode: 'empieza' | 'contiene';
  definition: string;
  answer: string;
  note: string;
}

export interface RoscoSet {
  id: string;
  name: string;
  subtitle: string;
  color: 'sky' | 'amber';
  items: RoscoItem[];
}

/* --- DESEMPATE EXPRÉS --- */
export interface TiebreakerQuestion {
  id: string;
  question: string;
  answerNumber: number;
  unit: string;
  explanation: string;
}

/* --- SINCRONIZACIÓN DOBLE PANTALLA (CHULETA DEL PROFE) --- */
export interface TeacherActionDescriptor {
  id: string;
  label: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';
}

export interface TeacherSyncState {
  updatedAt: number;
  gameId: GameId;
  gameTitle: string;
  roundLabel: string;
  activeTeamName: string;
  prompt: string;
  secretAnswer: string;
  extraInfo?: string;
  explanation?: string;
  citation?: string;
  teams: Team[];
  actions?: TeacherActionDescriptor[];
}

export interface TeacherCommandMessage {
  type: 'TEACHER_COMMAND';
  actionId: string;
  payload?: unknown;
}

export interface TeacherStateMessage {
  type: 'TEACHER_STATE';
  state: TeacherSyncState;
}

export interface TeacherPingMessage {
  type: 'TEACHER_PING';
}

export type StudioBroadcastMessage =
  | TeacherStateMessage
  | TeacherCommandMessage
  | TeacherPingMessage;
