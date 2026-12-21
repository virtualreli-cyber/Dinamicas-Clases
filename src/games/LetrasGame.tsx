import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { LETRAS_ROUNDS } from '../data/letras';
import type { LetrasTier, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { LearningPill } from '../components/LearningPill';

interface LetrasGameProps {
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
  char: string; // Uppercase without accent (keeps Ñ)
}

const ROUND_SECONDS = 35;

const TIER_META: Record<LetrasTier, { label: string; pts: number; badge: string }> = {
  facil: {
    label: '6–8 letras',
    pts: 150,
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/40',
  },
  medio: {
    label: '8 letras',
    pts: 250,
    badge: 'bg-sky-100 text-sky-800 ring-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/40',
  },
  dificil: {
    label: 'Reto 9–11 letras',
    pts: 400,
    badge: 'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-400/20 dark:text-amber-300 dark:ring-amber-400/50',
  },
};

function stripAccents(word: string): string {
  return word
    .toUpperCase()
    .split('')
    .map((ch) => (ch === 'Ñ' ? 'Ñ' : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))
    .join('');
}

function buildScrambledTiles(cleanWord: string): LetterTile[] {
  const base: LetterTile[] = cleanWord.split('').map((char, uid) => ({ uid, char }));
  const arr = [...base];
  // Fisher-Yates shuffle ensuring order differs from target word
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.map((t) => t.char).join('') !== cleanWord) break;
  }
  return arr;
}

export const LetrasGame: React.FC<LetrasGameProps> = ({
  teams,
  activeTeamIndex,
  onAwardPoints,
  onNextTeam,
  onMarkComplete,
  onGoNextGame,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = LETRAS_ROUNDS[roundIdx];
  const cleanTarget = useMemo(() => stripAccents(round.word), [round.word]);

  const [pool, setPool] = useState<LetterTile[]>(() => buildScrambledTiles(stripAccents(LETRAS_ROUNDS[0].word)));
  const [placed, setPlaced] = useState<Array<LetterTile | null>>(() =>
    Array(stripAccents(LETRAS_ROUNDS[0].word).length).fill(null)
  );
  const [status, setStatus] = useState<'playing' | 'solved' | 'revealed'>('playing');
  const [wrongShake, setWrongShake] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [showProfeAnswer, setShowProfeAnswer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);

  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const tier = TIER_META[round.tier];

  const loadRound = useCallback((idx: number) => {
    const target = stripAccents(LETRAS_ROUNDS[idx].word);
    setRoundIdx(idx);
    setPool(buildScrambledTiles(target));
    setPlaced(Array(target.length).fill(null));
    setStatus('playing');
    setWrongShake(false);
    setShowClue(false);
    setShowProfeAnswer(false);
    setTimeLeft(ROUND_SECONDS);
    setTimerRunning(false);
  }, []);

  // Countdown clock
  useEffect(() => {
    if (!timerRunning || status !== 'playing') return;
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
  }, [timerRunning, status]);

  const triggerSolveSuccess = useCallback(() => {
    const exactTiles: LetterTile[] = round.word
      .toUpperCase()
      .split('')
      .map((char, uid) => ({ uid: 1000 + uid, char }));
    setPlaced(exactTiles);
    setPool([]);
    setStatus('solved');
    setTimerRunning(false);
    onAwardPoints(activeTeam.id, round.points);
    audio.correct();
    confetti({
      particleCount: 100,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#F5C542', '#38BDF8', '#10B981', '#A855F7'],
    });
  }, [round.word, round.points, activeTeam.id, onAwardPoints]);

  const handleRevealNoPoints = useCallback(() => {
    if (status !== 'playing') return;
    const exactTiles: LetterTile[] = round.word
      .toUpperCase()
      .split('')
      .map((char, uid) => ({ uid: 1000 + uid, char }));
    setPlaced(exactTiles);
    setPool([]);
    setStatus('revealed');
    setTimerRunning(false);
    audio.wrong();
  }, [status, round.word]);

  const checkCompletedWord = useCallback(
    (nextPlaced: Array<LetterTile | null>) => {
      if (nextPlaced.some((t) => t === null)) return;
      const attempt = nextPlaced.map((t) => t!.char).join('');
      if (attempt === cleanTarget) {
        triggerSolveSuccess();
      } else {
        audio.wrong();
        setWrongShake(true);
        window.setTimeout(() => setWrongShake(false), 550);
      }
    },
    [cleanTarget, triggerSolveSuccess]
  );

  const handlePickFromPool = useCallback(
    (tile: LetterTile) => {
      if (status !== 'playing') return;
      const emptyIdx = placed.findIndex((s) => s === null);
      if (emptyIdx === -1) return;

      const nextPlaced = [...placed];
      nextPlaced[emptyIdx] = tile;
      setPlaced(nextPlaced);
      setPool((prev) => prev.filter((t) => t.uid !== tile.uid));
      audio.click();
      checkCompletedWord(nextPlaced);
    },
    [status, placed, checkCompletedWord]
  );

  const handleRemoveFromSlot = useCallback(
    (slotIdx: number) => {
      if (status !== 'playing') return;
      const tile = placed[slotIdx];
      if (!tile) return;
      const nextPlaced = [...placed];
      nextPlaced[slotIdx] = null;
      setPlaced(nextPlaced);
      setPool((prev) => [...prev, tile]);
      audio.click();
    },
    [status, placed]
  );

  const handleBackspace = useCallback(() => {
    if (status !== 'playing') return;
    for (let i = placed.length - 1; i >= 0; i--) {
      if (placed[i] !== null) {
        handleRemoveFromSlot(i);
        return;
      }
    }
  }, [status, placed, handleRemoveFromSlot]);

  const handleClearSlots = useCallback(() => {
    if (status !== 'playing') return;
    const returned = placed.filter((t): t is LetterTile => t !== null);
    if (returned.length === 0) return;
    setPool((prev) => [...prev, ...returned]);
    setPlaced(Array(cleanTarget.length).fill(null));
    audio.click();
  }, [status, placed, cleanTarget.length]);

  const handleShufflePool = useCallback(() => {
    if (status !== 'playing') return;
    setPool((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    audio.coinMove();
  }, [status]);

  const handleAutoPlaceOneLetter = useCallback(() => {
    if (status !== 'playing') return;
    // Find first slot that is empty or has a wrong letter
    const targetSlot = placed.findIndex((t, i) => !t || t.char !== cleanTarget[i]);
    if (targetSlot === -1) return;

    const neededChar = cleanTarget[targetSlot];
    const nextPlaced = [...placed];
    let nextPool = [...pool];

    // If something wrong was in targetSlot, return it to pool first
    if (nextPlaced[targetSlot] !== null) {
      nextPool.push(nextPlaced[targetSlot]!);
      nextPlaced[targetSlot] = null;
    }

    // Try finding neededChar in pool first
    const poolIdx = nextPool.findIndex((t) => t.char === neededChar);
    if (poolIdx !== -1) {
      const [picked] = nextPool.splice(poolIdx, 1);
      nextPlaced[targetSlot] = picked;
    } else {
      // Otherwise steal it from a misplaced later slot
      const stealIdx = nextPlaced.findIndex(
        (t, i) => i !== targetSlot && t !== null && t.char === neededChar && t.char !== cleanTarget[i]
      );
      if (stealIdx !== -1) {
        nextPlaced[targetSlot] = nextPlaced[stealIdx];
        nextPlaced[stealIdx] = null;
      }
    }

    setPool(nextPool);
    setPlaced(nextPlaced);
    audio.wireCut();
    checkCompletedWord(nextPlaced);
  }, [status, placed, pool, cleanTarget, checkCompletedWord]);

  const handleNextRound = useCallback(() => {
    audio.click();
    onNextTeam();
    loadRound((roundIdx + 1) % LETRAS_ROUNDS.length);
  }, [onNextTeam, loadRound, roundIdx]);

  // Keyboard typing support for fast classroom play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        status !== 'playing' ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key.length === 1) {
        const ch = stripAccents(e.key);
        if (/^[A-ZÑ]$/.test(ch)) {
          const match = pool.find((t) => t.char === ch);
          if (match) {
            e.preventDefault();
            handlePickFromPool(match);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, pool, handleBackspace, handlePickFromPool]);

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'toggleTimer', label: timerRunning ? 'Pausar 35s' : 'Iniciar 35s', tone: 'sky' },
      { id: 'clue', label: 'Mostrar pista', tone: 'slate' },
      { id: 'autoLetter', label: 'Colocar 1 letra', tone: 'amber' },
      { id: 'solve', label: `¡Acertada! (+${round.points})`, tone: 'emerald' },
      { id: 'nextRound', label: 'Siguiente palabra + Turno', tone: 'rose' },
    ];
    onSyncTeacher({
      gameId: 'letras',
      gameTitle: 'Prueba 5 · Cifras y Letras (Letras de Belén)',
      roundLabel: `Palabra ${roundIdx + 1}/${LETRAS_ROUNDS.length} · ${round.category} (+${round.points} pts)`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: `Letras desordenadas (${cleanTarget.length} letras) · Pista: ${round.clue}`,
      secretAnswer: round.word.toUpperCase(),
      extraInfo: `Construyendo ahora: "${placed.map((t) => t?.char ?? '_').join(' ')}"`,
      explanation: round.explanation,
      citation: round.citation,
      actions,
    });
  }, [roundIdx, round, activeTeam, cleanTarget.length, placed, timerRunning, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'toggleTimer') setTimerRunning((v) => !v);
      if (actionId === 'clue') setShowClue(true);
      if (actionId === 'autoLetter') handleAutoPlaceOneLetter();
      if (actionId === 'solve' && status === 'playing') triggerSolveSuccess();
      if (actionId === 'nextRound') handleNextRound();
    });
  }, [
    registerCommandHandler,
    handleAutoPlaceOneLetter,
    status,
    triggerSolveSuccess,
    handleNextRound,
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-purple-800 ring-1 ring-purple-300 dark:bg-purple-500/20 dark:text-purple-300 dark:ring-purple-400/40">
              Prueba 5 · Cifras y Letras (Castellano)
            </span>
            <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ring-1 ${tier.badge}`}>
              {tier.label} · +{round.points} pts
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            Letras de Belén — ¡Ordena la Palabra!
          </h1>
        </div>

        {/* Word Picker Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {LETRAS_ROUNDS.map((r, i) => (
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

      {/* Main Cifras y Letras Stage */}
      <div
        className={`studio-card gold-border rounded-3xl p-5 sm:p-8 ${
          wrongShake ? 'animate-boom-shake' : ''
        }`}
      >
        {/* Top Control Row inside card */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
              Turno:{' '}
              <strong className="text-amber-700 dark:text-amber-300">
                {activeTeam.emoji} {activeTeam.name}
              </strong>
            </span>
            <span className="rounded-xl bg-purple-100 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-purple-800 ring-1 ring-purple-300 dark:bg-purple-500/20 dark:text-purple-200 dark:ring-purple-400/40">
              Categoría: {round.category}
            </span>
            <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 dark:bg-white/5 dark:text-slate-300">
              {cleanTarget.length} letras
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfeAnswer((v) => !v)}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              title="Solo profe: ver solución discretamente"
            >
              {showProfeAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showProfeAnswer ? 'Ocultar' : 'Profe'}
            </button>

            <div
              className={`font-mono-num rounded-xl border px-4 py-1.5 text-2xl font-black ${
                timeLeft <= 10 && timerRunning
                  ? 'border-rose-400 bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-100 text-sky-700 dark:border-white/15 dark:bg-slate-950/80 dark:text-sky-300'
              }`}
            >
              {String(timeLeft).padStart(2, '0')}s
            </div>

            <button
              onClick={() => setTimerRunning((v) => !v)}
              disabled={status !== 'playing'}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-black text-slate-950 transition hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timerRunning ? 'Pausar' : 'Reloj'}
            </button>
          </div>
        </div>

        {showProfeAnswer && (
          <div className="mt-3 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2 text-center text-xs font-bold text-purple-900 dark:border-purple-400/35 dark:bg-purple-500/15 dark:text-purple-100">
            Solución profe: <strong className="text-sm text-purple-950 dark:text-white">{round.word}</strong>
          </div>
        )}

        {/* Clue Box (optional) */}
        {showClue && (
          <div className="mt-4 flex items-center justify-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3 text-center text-base font-bold text-amber-950 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-100">
            <HelpCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <span>{round.clue}</span>
          </div>
        )}

        {/* TOP ROW: Answer Construction Slots */}
        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-700 dark:text-amber-300">
              {status === 'solved'
                ? `🎉 ¡PALABRA EXACTA! +${round.points} puntos para ${activeTeam.name}`
                : status === 'revealed'
                  ? 'Solución revelada'
                  : 'Palabra ordenada (haz clic en las fichas o escribe con el teclado)'}
            </span>
            {status === 'playing' && placed.some((t) => t !== null) && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBackspace}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
                >
                  <Delete className="h-3.5 w-3.5" />
                  Borrar
                </button>
                <button
                  onClick={handleClearSlots}
                  className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
                >
                  Vaciar
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50/60 p-5 shadow-inner dark:border-sky-400/30 dark:bg-[#060d24] sm:gap-2.5 sm:p-6">
            {placed.map((tile, idx) => {
              const isSolved = status === 'solved';
              const isRevealed = status === 'revealed';
              return (
                <button
                  key={idx}
                  onClick={() => handleRemoveFromSlot(idx)}
                  disabled={!tile || status !== 'playing'}
                  className={`font-display flex h-14 w-12 items-center justify-center rounded-xl border-2 text-2xl font-black transition-all sm:h-18 sm:w-16 sm:text-4xl ${
                    isSolved
                      ? 'scale-105 border-emerald-400 bg-gradient-to-b from-emerald-300 to-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                      : isRevealed
                        ? 'border-amber-400 bg-gradient-to-b from-amber-200 to-amber-400 text-slate-950'
                        : tile
                          ? 'border-amber-400 bg-gradient-to-b from-amber-100 to-amber-300 text-slate-950 shadow-md hover:-translate-y-0.5 cursor-pointer'
                          : 'border-dashed border-sky-300 bg-white text-slate-400 dark:border-sky-400/40 dark:bg-slate-900/60 dark:text-slate-600'
                  }`}
                >
                  {tile ? tile.char : idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM ROW: Scrambled Cifras y Letras Tiles */}
        {status === 'playing' && (
          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                Letras desordenadas disponibles
              </span>
              <button
                onClick={handleShufflePool}
                className="flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25 cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Barajar de nuevo
              </button>
            </div>

            <div className="flex min-h-[96px] flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/60 sm:gap-3">
              {pool.length === 0 ? (
                <span className="text-sm font-bold text-rose-600 dark:text-rose-300">
                  ¡Orden incorrecto! Haz clic en alguna ficha de arriba para corregirla.
                </span>
              ) : (
                pool.map((tile) => (
                  <button
                    key={tile.uid}
                    onClick={() => handlePickFromPool(tile)}
                    className="font-display flex h-14 w-12 items-center justify-center rounded-xl border-2 border-sky-400 bg-gradient-to-b from-sky-500 via-blue-600 to-indigo-700 text-2xl font-black text-white shadow-lg shadow-blue-900/25 transition hover:-translate-y-1 hover:scale-105 hover:border-amber-300 hover:brightness-110 active:scale-95 sm:h-16 sm:w-14 sm:text-3xl cursor-pointer"
                  >
                    {tile.char}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Action Helpers Row */}
        {status === 'playing' && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setShowClue(true);
                  audio.click();
                }}
                disabled={showClue}
                className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-extrabold text-amber-800 transition hover:bg-amber-100 disabled:opacity-45 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:bg-amber-400/25 cursor-pointer"
              >
                <Lightbulb className="h-4 w-4" />
                {showClue ? 'Pista visible' : 'Ver pista'}
              </button>

              <button
                onClick={handleAutoPlaceOneLetter}
                className="flex items-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2.5 text-xs font-extrabold text-purple-800 transition hover:bg-purple-100 dark:border-purple-400/40 dark:bg-purple-500/15 dark:text-purple-200 dark:hover:bg-purple-500/25 cursor-pointer"
              >
                <Wand2 className="h-4 w-4" />
                Colocar 1 letra
              </button>

              <button
                onClick={() => loadRound(roundIdx)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRevealNoPoints}
                className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25 cursor-pointer"
              >
                Mostrar solución (0 pts)
              </button>
              <button
                onClick={triggerSolveSuccess}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 cursor-pointer"
                title="Usa este botón si un equipo acierta la palabra de viva voz"
              >
                <CheckCircle2 className="h-4 w-4" />
                ¡La dijeron bien! (+{round.points})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Learning Pill */}
      {status !== 'playing' && (
        <div className="mt-5">
          <LearningPill
            title={
              status === 'solved'
                ? `¡${round.word}! · ¿Sabías qué…?`
                : `La palabra oculta era ${round.word} · ¿Sabías qué…?`
            }
            explanation={round.explanation}
            citation={round.citation}
          />
        </div>
      )}

      {/* Footer Nav */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={handleNextRound}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Siguiente palabra y pasar turno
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
  );
};
