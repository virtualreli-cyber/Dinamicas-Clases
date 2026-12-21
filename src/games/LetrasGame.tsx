import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { LetrasRound, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleArray } from '../utils/shuffle';
import { LearningPill } from '../components/LearningPill';

interface LetrasGameProps {
  rounds: LetrasRound[];
  gameTitle: string;
  teams: Team[];
  activeTeamIndex: number;
  onAwardPoints: (teamId: string, points: number) => void;
  onNextTeam: () => void;
  onMarkComplete: () => void;
  onGoNextGame: () => void;
  onSyncTeacher: (state: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => void;
  registerCommandHandler: (handler: (actionId: string) => void) => void;
}

interface LetterTile {
  uid: number;
  char: string;
}

interface FoundWordEntry {
  id: string;
  word: string;
  normalized: string;
  length: number;
  points: number;
  isFullWord: boolean;
  teamId: string;
  teamName: string;
  teamEmoji: string;
}

const ROUND_SECONDS = 60;

// Progressive length scoring: longer words score dramatically more!
const LENGTH_POINTS: Array<{ len: string; pts: number }> = [
  { len: '3', pts: 30 },
  { len: '4', pts: 60 },
  { len: '5', pts: 100 },
  { len: '6', pts: 160 },
  { len: '7', pts: 240 },
  { len: '8', pts: 340 },
  { len: '9+', pts: 450 },
];

function scoreForLength(len: number, isPleno: boolean): number {
  if (isPleno) return 600;
  if (len <= 2) return 0;
  if (len === 3) return 30;
  if (len === 4) return 60;
  if (len === 5) return 100;
  if (len === 6) return 160;
  if (len === 7) return 240;
  if (len === 8) return 340;
  return 450;
}

function stripAccents(word: string): string {
  return word
    .toUpperCase()
    .trim()
    .split('')
    .map((ch) => (ch === 'Ñ' ? 'Ñ' : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))
    .join('');
}

function buildScrambledTiles(cleanWord: string): LetterTile[] {
  const base: LetterTile[] = cleanWord.split('').map((char, uid) => ({ uid, char }));
  const arr = [...base];
  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.map((t) => t.char).join('') !== cleanWord) break;
  }
  return arr;
}

function validateWordAgainstTiles(
  rawInput: string,
  tiles: LetterTile[]
): {
  validLetters: boolean;
  usedTileUids: number[];
  missingChars: string[];
  cleanInput: string;
} {
  const cleanInput = stripAccents(rawInput).replace(/[^A-ZÑ]/g, '');
  const remaining = [...tiles];
  const usedTileUids: number[] = [];
  const missingChars: string[] = [];

  for (const ch of cleanInput) {
    const idx = remaining.findIndex((t) => t.char === ch);
    if (idx !== -1) {
      usedTileUids.push(remaining[idx].uid);
      remaining.splice(idx, 1);
    } else {
      missingChars.push(ch);
    }
  }

  return {
    validLetters: missingChars.length === 0,
    usedTileUids,
    missingChars,
    cleanInput,
  };
}

export const LetrasGame: React.FC<LetrasGameProps> = ({
  rounds: sourceRounds,
  gameTitle,
  teams,
  activeTeamIndex,
  onAwardPoints,
  onNextTeam,
  onMarkComplete,
  onGoNextGame,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  const [shuffledRounds, setShuffledRounds] = useState<LetrasRound[]>(() =>
    shuffleArray(sourceRounds)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const round = shuffledRounds[roundIdx] ?? shuffledRounds[0];
  const cleanTarget = useMemo(() => stripAccents(round.word), [round.word]);

  const [tiles, setTiles] = useState<LetterTile[]>(() =>
    buildScrambledTiles(stripAccents((shuffledRounds[0] ?? sourceRounds[0]).word))
  );
  const [typedWord, setTypedWord] = useState('');
  const [foundWords, setFoundWords] = useState<FoundWordEntry[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'pleno'; text: string } | null>(
    null
  );
  const [shakeError, setShakeError] = useState(false);
  const [autoNextTeam, setAutoNextTeam] = useState(true);
  const [revealedFull, setRevealedFull] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [showProfeAnswer, setShowProfeAnswer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const activeTeamDisplay = activeTeam.name.trim() || `Equipo ${activeTeamIndex + 1}`;

  const liveCheck = useMemo(
    () => validateWordAgainstTiles(typedWord, tiles),
    [typedWord, tiles]
  );

  const loadRoundFromList = useCallback((list: LetrasRound[], idx: number) => {
    const target = stripAccents(list[idx].word);
    setRoundIdx(idx);
    setTiles(buildScrambledTiles(target));
    setTypedWord('');
    setFoundWords([]);
    setFeedback(null);
    setShakeError(false);
    setRevealedFull(false);
    setShowClue(false);
    setShowProfeAnswer(false);
    setTimeLeft(ROUND_SECONDS);
    setTimerRunning(false);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  }, []);

  const loadRound = useCallback(
    (idx: number) => loadRoundFromList(shuffledRounds, idx),
    [loadRoundFromList, shuffledRounds]
  );

  const handleReshuffleAll = () => {
    audio.coinMove();
    const nextList = shuffleArray(sourceRounds);
    setShuffledRounds(nextList);
    loadRoundFromList(nextList, 0);
  };

  // Timer countdown
  useEffect(() => {
    if (!timerRunning || revealedFull) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimerRunning(false);
          audio.wrong();
          return 0;
        }
        audio.tick(prev <= 10);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, revealedFull]);

  const handleShuffle = useCallback(() => {
    setTiles((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    audio.coinMove();
  }, []);

  const triggerError = (msg: string) => {
    audio.wrong();
    setFeedback({ type: 'err', text: msg });
    setShakeError(true);
    window.setTimeout(() => setShakeError(false), 520);
  };

  const handleSubmitWord = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const { validLetters, missingChars, cleanInput } = validateWordAgainstTiles(typedWord, tiles);

      if (cleanInput.length < 3) {
        triggerError('La palabra debe tener al menos 3 letras.');
        return;
      }

      if (!validLetters) {
        const uniqueMissing = Array.from(new Set(missingChars)).join(', ');
        triggerError(
          `No se puede formar con estas fichas: faltan o sobran letras (${uniqueMissing}).`
        );
        return;
      }

      if (foundWords.some((f) => f.normalized === cleanInput)) {
        triggerError(`«${cleanInput}» ya fue encontrada en esta ronda. ¡Probad otra!`);
        return;
      }

      const isPleno = cleanInput === cleanTarget;
      const pts = scoreForLength(cleanInput.length, isPleno);
      const displayWord = isPleno ? round.word : typedWord.trim().toUpperCase();

      const entry: FoundWordEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word: displayWord,
        normalized: cleanInput,
        length: cleanInput.length,
        points: pts,
        isFullWord: isPleno,
        teamId: activeTeam.id,
        teamName: activeTeamDisplay,
        teamEmoji: activeTeam.emoji,
      };

      setFoundWords((prev) => [entry, ...prev]);
      onAwardPoints(activeTeam.id, pts);
      setTypedWord('');

      if (isPleno) {
        setRevealedFull(true);
        setTimerRunning(false);
        audio.fanfare();
        setFeedback({
          type: 'pleno',
          text: `🏆 ¡PLENO NAVIDEÑO! ${activeTeamDisplay} descubre «${round.word}» y suma +${pts} pts.`,
        });
        confetti({
          particleCount: 130,
          spread: 100,
          origin: { y: 0.55 },
          colors: ['#F5C542', '#10B981', '#38BDF8', '#A855F7'],
        });
      } else {
        audio.correct();
        setFeedback({
          type: 'ok',
          text: `✅ «${displayWord}» (${cleanInput.length} letras) → +${pts} pts para ${activeTeamDisplay}.`,
        });
        if (autoNextTeam) {
          onNextTeam();
        }
      }

      window.setTimeout(() => inputRef.current?.focus(), 40);
    },
    [
      typedWord,
      tiles,
      foundWords,
      cleanTarget,
      round.word,
      activeTeam.id,
      activeTeam.emoji,
      activeTeamDisplay,
      onAwardPoints,
      autoNextTeam,
      onNextTeam,
    ]
  );

  const handleRevokeWord = (entry: FoundWordEntry) => {
    setFoundWords((prev) => prev.filter((f) => f.id !== entry.id));
    onAwardPoints(entry.teamId, -entry.points);
    audio.click();
    setFeedback({
      type: 'err',
      text: `Anulada «${entry.word}» (-${entry.points} pts a ${entry.teamName}).`,
    });
  };

  const handleRevealSecret = useCallback(() => {
    setRevealedFull(true);
    setTimerRunning(false);
    audio.click();
  }, []);

  const handleNextRound = useCallback(() => {
    audio.click();
    onNextTeam();
    if (roundIdx + 1 < shuffledRounds.length) {
      loadRoundFromList(shuffledRounds, roundIdx + 1);
    } else {
      const nextList = shuffleArray(sourceRounds);
      setShuffledRounds(nextList);
      loadRoundFromList(nextList, 0);
    }
  }, [onNextTeam, loadRoundFromList, roundIdx, shuffledRounds, sourceRounds]);

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'toggleTimer', label: timerRunning ? 'Pausar 60s' : 'Iniciar 60s', tone: 'sky' },
      { id: 'clue', label: 'Mostrar pista', tone: 'amber' },
      { id: 'shuffle', label: 'Barajar fichas', tone: 'slate' },
      { id: 'reveal', label: 'Revelar palabra máxima', tone: 'emerald' },
      { id: 'nextRound', label: 'Siguiente ronda + Turno', tone: 'rose' },
    ];
    onSyncTeacher({
      gameId: 'letras',
      gameTitle: `Prueba 5 · ${gameTitle}`,
      roundLabel: `Ronda ${roundIdx + 1}/${shuffledRounds.length} · ${round.category} (${cleanTarget.length} letras)`,
      activeTeamName: `${activeTeam.emoji} ${activeTeamDisplay}`,
      prompt: `Pista de la palabra máxima: ${round.clue}`,
      secretAnswer: `PLENO (${cleanTarget.length} letras): ${round.word.toUpperCase()}`,
      extraInfo: round.sampleSubwords
        ? `Ejemplos de palabras cortas válidas: ${round.sampleSubwords.join(' · ')}`
        : undefined,
      explanation: round.explanation,
      citation: round.citation,
      actions,
    });
  }, [roundIdx, round, cleanTarget.length, activeTeam.emoji, activeTeamDisplay, timerRunning, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'toggleTimer') setTimerRunning((v) => !v);
      if (actionId === 'clue') setShowClue(true);
      if (actionId === 'shuffle') handleShuffle();
      if (actionId === 'reveal') handleRevealSecret();
      if (actionId === 'nextRound') handleNextRound();
    });
  }, [registerCommandHandler, handleShuffle, handleRevealSecret, handleNextRound]);

  const longestFound = useMemo(
    () => foundWords.reduce((max, item) => Math.max(max, item.length), 0),
    [foundWords]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-purple-800 ring-1 ring-purple-300 dark:bg-purple-500/20 dark:text-purple-300 dark:ring-purple-400/40">
              Prueba 5 · Cifras y Letras (Castellano)
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Ronda {roundIdx + 1} de {shuffledRounds.length} · {cleanTarget.length} letras disponibles
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle} — ¡Forma Palabras Más Largas!
          </h1>
        </div>

        {/* Round Picker Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleReshuffleAll}
            className="flex h-8 items-center gap-1 rounded-lg border border-purple-300 bg-purple-50 px-2.5 text-xs font-extrabold text-purple-800 hover:bg-purple-100 dark:border-purple-400/35 dark:bg-purple-500/15 dark:text-purple-200 cursor-pointer"
            title="Barajar de nuevo todas las palabras largas"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Barajar
          </button>
          {shuffledRounds.map((r, i) => (
            <button
              key={r.id}
              onClick={() => loadRound(i)}
              className={`h-8 w-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                i === roundIdx
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/35 dark:bg-purple-500'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Main Stage */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div
            className={`studio-card gold-border rounded-3xl p-5 sm:p-7 ${
              shakeError ? 'animate-boom-shake' : ''
            }`}
          >
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                  Turno:{' '}
                  <strong className="text-amber-700 dark:text-amber-300">
                    {activeTeam.emoji} {activeTeamDisplay}
                  </strong>
                </span>
                <span className="rounded-xl bg-purple-100 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-purple-800 ring-1 ring-purple-300 dark:bg-purple-500/20 dark:text-purple-200 dark:ring-purple-400/40">
                  {round.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowProfeAnswer((v) => !v)}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 cursor-pointer"
                >
                  {showProfeAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showProfeAnswer ? 'Ocultar' : 'Profe'}
                </button>

                <div
                  className={`font-mono-num rounded-xl border px-3.5 py-1.5 text-xl font-black ${
                    timeLeft <= 10 && timerRunning
                      ? 'border-rose-400 bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'border-slate-200 bg-slate-100 text-sky-700 dark:border-white/15 dark:bg-slate-950/80 dark:text-sky-300'
                  }`}
                >
                  {String(timeLeft).padStart(2, '0')}s
                </div>

                <button
                  onClick={() => setTimerRunning((v) => !v)}
                  disabled={revealedFull}
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-black text-slate-950 transition hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
                >
                  {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {timerRunning ? 'Pausar' : 'Reloj'}
                </button>
              </div>
            </div>

            {showProfeAnswer && (
              <div className="mt-3 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2 text-xs font-bold text-purple-900 dark:border-purple-400/35 dark:bg-purple-500/15 dark:text-purple-100">
                Pleno ({cleanTarget.length} letras):{' '}
                <strong className="text-sm text-purple-950 dark:text-white">{round.word}</strong>
                {round.sampleSubwords && (
                  <span className="ml-2 font-medium opacity-80">
                    · Ejemplos: {round.sampleSubwords.slice(0, 5).join(', ')}
                  </span>
                )}
              </div>
            )}

            {showClue && (
              <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-bold text-amber-950 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-100">
                <HelpCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
                <span>Pista para el Pleno ({cleanTarget.length} letras): {round.clue}</span>
              </div>
            )}

            {/* BIG SCRAMBLED LETTER TILES (live-highlighted as you type!) */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                  {revealedFull
                    ? `🏆 Palabra Navideña Completa (${round.word.length} letras)`
                    : 'Fichas disponibles (se iluminan al escribir tu palabra)'}
                </span>
                {!revealedFull && (
                  <button
                    onClick={handleShuffle}
                    className="flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-800 hover:bg-sky-100 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200 cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Barajar
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 shadow-inner dark:border-sky-400/30 dark:bg-[#060d24] sm:gap-2.5 sm:p-5">
                {revealedFull
                  ? round.word
                      .toUpperCase()
                      .split('')
                      .map((ch, idx) => (
                        <div
                          key={idx}
                          className="font-display flex h-14 w-12 items-center justify-center rounded-xl border-2 border-emerald-400 bg-gradient-to-b from-emerald-300 to-emerald-500 text-2xl font-black text-slate-950 shadow-lg sm:h-16 sm:w-14 sm:text-3xl"
                        >
                          {ch}
                        </div>
                      ))
                  : tiles.map((tile) => {
                      const isUsed = liveCheck.usedTileUids.includes(tile.uid);
                      return (
                        <button
                          key={tile.uid}
                          type="button"
                          onClick={() => {
                            setTypedWord((prev) => prev + tile.char);
                            audio.click();
                            inputRef.current?.focus();
                          }}
                          className={`font-display flex h-14 w-12 items-center justify-center rounded-xl border-2 text-2xl font-black shadow-md transition-all sm:h-16 sm:w-14 sm:text-3xl cursor-pointer ${
                            isUsed
                              ? 'scale-105 -translate-y-1 border-amber-400 bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950 ring-2 ring-amber-400/60'
                              : 'border-sky-400 bg-gradient-to-b from-sky-500 via-blue-600 to-indigo-700 text-white hover:-translate-y-0.5 hover:brightness-110'
                          }`}
                          title="Puedes teclear directamente o hacer clic en una ficha"
                        >
                          {tile.char}
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* DIRECT KEYBOARD WORD CHECKER */}
            {!revealedFull && (
              <form onSubmit={handleSubmitWord} className="mt-5">
                <label className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Keyboard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    Escribe cualquier palabra con estas letras y pulsa Enter:
                  </span>
                  {liveCheck.cleanInput.length > 0 && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                        !liveCheck.validLetters
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                          : liveCheck.cleanInput.length < 3
                            ? 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      }`}
                    >
                      {!liveCheck.validLetters
                        ? `✕ Letras no disponibles: ${Array.from(new Set(liveCheck.missingChars)).join(', ')}`
                        : liveCheck.cleanInput === cleanTarget
                          ? '🏆 ¡PLENO NAVIDEÑO! +600 pts'
                          : liveCheck.cleanInput.length < 3
                            ? `${liveCheck.cleanInput.length} letras (mín. 3)`
                            : `✓ ${liveCheck.cleanInput.length} letras válidas → +${scoreForLength(liveCheck.cleanInput.length, false)} pts`}
                    </span>
                  )}
                </label>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    ref={inputRef}
                    type="text"
                    value={typedWord}
                    onChange={(e) => {
                      setTypedWord(e.target.value.toUpperCase());
                      if (feedback?.type === 'err') setFeedback(null);
                    }}
                    placeholder="Ej.: CAMINO, CANTO, NOCHE… y pulsa Enter"
                    autoComplete="off"
                    spellCheck={false}
                    className={`font-display flex-1 rounded-2xl border-2 bg-white px-5 py-3.5 text-xl font-black uppercase tracking-widest text-slate-900 outline-none transition placeholder:font-sans placeholder:text-sm placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 dark:bg-slate-950/90 dark:text-white ${
                      typedWord && !liveCheck.validLetters
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-slate-300 focus:border-purple-500 dark:border-white/15 dark:focus:border-amber-400'
                    }`}
                  />
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-105 cursor-pointer"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Comprobar
                  </button>
                </div>

                {/* Quick toggles & helper buttons */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={autoNextTeam}
                      onChange={(e) => setAutoNextTeam(e.target.checked)}
                      className="h-4 w-4 rounded accent-amber-500"
                    />
                    Pasar turno automáticamente tras cada palabra válida
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowClue(true);
                        audio.click();
                      }}
                      disabled={showClue}
                      className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 disabled:opacity-45 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200 cursor-pointer"
                    >
                      <Lightbulb className="h-4 w-4" />
                      Pista del Pleno
                    </button>

                    <button
                      type="button"
                      onClick={handleRevealSecret}
                      className="flex items-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-3.5 py-2 text-xs font-extrabold text-purple-800 hover:bg-purple-100 dark:border-purple-400/40 dark:bg-purple-500/15 dark:text-purple-200 cursor-pointer"
                    >
                      <Crown className="h-4 w-4" />
                      Revelar Palabra Máxima
                    </button>

                    <button
                      type="button"
                      onClick={() => loadRound(roundIdx)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reiniciar
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Instant Feedback Banner */}
            {feedback && (
              <div
                className={`mt-4 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-extrabold ${
                  feedback.type === 'err'
                    ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200'
                    : feedback.type === 'pleno'
                      ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-400/60 dark:bg-amber-400/20 dark:text-amber-100'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                }`}
              >
                {feedback.type === 'err' ? (
                  <XCircle className="h-5 w-5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          {revealedFull && (
            <LearningPill
              title={`Palabra Máxima: ${round.word} · ¿Sabías qué…?`}
              explanation={round.explanation}
              citation={round.citation}
            />
          )}

          {/* Footer Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleNextRound}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Siguiente palabra larga
            </button>

            <button
              onClick={() => {
                onMarkComplete();
                onGoNextGame();
              }}
              className="flex items-center gap-2 rounded-2xl border border-sky-300 bg-sky-50 px-6 py-3.5 text-sm font-black text-sky-900 transition hover:bg-sky-100 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-100 dark:hover:bg-sky-500/30 cursor-pointer"
            >
              ¡Ir a la Gran Final: El Rosco de Pasapalabra!
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Scoring Scale + Found Words Leaderboard */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* Points by Length Scale */}
          <div className="studio-card rounded-3xl p-5">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Puntos según longitud
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              ¡Cuanto más larga sea la palabra, más puntos suma!
            </p>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {LENGTH_POINTS.map((row) => (
                <div
                  key={row.len}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-center dark:border-white/10 dark:bg-slate-950/60"
                >
                  <span className="block text-[10px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
                    {row.len} let.
                  </span>
                  <span className="font-mono-num text-sm font-black text-slate-900 dark:text-white">
                    +{row.pts}
                  </span>
                </div>
              ))}
              <div className="rounded-xl border border-amber-400 bg-amber-100 px-2 py-2 text-center dark:bg-amber-400/20">
                <span className="block text-[10px] font-black uppercase text-amber-800 dark:text-amber-300">
                  PLENO
                </span>
                <span className="font-mono-num text-sm font-black text-amber-900 dark:text-amber-200">
                  +600
                </span>
              </div>
            </div>
          </div>

          {/* Found Words Board */}
          <div className="studio-card flex flex-1 flex-col rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Palabras encontradas ({foundWords.length})
                </h3>
                {longestFound > 0 && (
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Récord de la ronda: {longestFound} letras
                  </p>
                )}
              </div>
            </div>

            {foundWords.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-white/10 dark:bg-slate-950/40">
                <Keyboard className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  Aún no hay palabras registradas. Escribe las palabras que digan los equipos para
                  ir sumando puntos.
                </p>
              </div>
            ) : (
              <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {foundWords.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                      item.isFullWord
                        ? 'border-amber-400 bg-amber-50 dark:bg-amber-400/15'
                        : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-950/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                          {item.word}
                        </span>
                        <span className="rounded-md bg-sky-100 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
                          {item.length}L
                        </span>
                      </div>
                      <span className="block truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {item.teamEmoji} {item.teamName}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono-num text-sm font-black text-emerald-700 dark:text-emerald-300">
                        +{item.points}
                      </span>
                      <button
                        onClick={() => handleRevokeWord(item)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-500/20 dark:hover:text-rose-300 cursor-pointer"
                        title="Anular palabra (si no existe en castellano) y restar los puntos"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
