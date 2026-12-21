import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Coins,
  Lock,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type { AtrapaRound, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleAtrapaRounds } from '../utils/shuffle';
import { LearningPill } from '../components/LearningPill';

interface AtrapaGameProps {
  rounds: AtrapaRound[];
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

const TOTAL_COINS = 10;
const POINTS_PER_COIN = 50; // 10 coins = 500 pts max
const ROUND_TIME = 45;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const AtrapaGame: React.FC<AtrapaGameProps> = ({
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
  const [shuffledRounds, setShuffledRounds] = useState<AtrapaRound[]>(() =>
    shuffleAtrapaRounds(sourceRounds)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [bets, setBets] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [phase, setPhase] = useState<'betting' | 'dropping' | 'done'>('betting');
  const [openedDoors, setOpenedDoors] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [timerRunning, setTimerRunning] = useState(false);

  const round = shuffledRounds[roundIdx] ?? shuffledRounds[0];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  const coinsPlaced = bets.reduce((a, b) => a + b, 0);
  const coinsRemaining = TOTAL_COINS - coinsPlaced;
  const nonEmptyDoors = bets.filter((b) => b > 0).length;
  const canDrop = phase === 'betting' && coinsRemaining === 0 && nonEmptyDoors <= 3;

  const resetRound = useCallback((idx: number) => {
    setRoundIdx(idx);
    setBets([0, 0, 0, 0]);
    setPhase('betting');
    setOpenedDoors([]);
    setTimeLeft(ROUND_TIME);
    setTimerRunning(false);
  }, []);

  const handleReshuffleAll = () => {
    audio.coinMove();
    setShuffledRounds(shuffleAtrapaRounds(sourceRounds));
    resetRound(0);
  };

  useEffect(() => {
    if (!timerRunning || phase !== 'betting') return;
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
  }, [timerRunning, phase]);

  const adjustBet = (doorIdx: number, delta: number) => {
    if (phase !== 'betting') return;
    setBets((prev) => {
      const next = [...prev] as [number, number, number, number];
      const currentTotal = prev.reduce((a, b) => a + b, 0);
      const remaining = TOTAL_COINS - currentTotal;
      if (delta > 0) {
        const add = Math.min(delta, remaining);
        if (add <= 0) return prev;
        // Prevent filling all 4 trapdoors (at least 1 must stay empty!)
        const willBeUsed = prev.filter((v, i) => (i === doorIdx ? v + add > 0 : v > 0)).length;
        if (willBeUsed > 3) return prev;
        next[doorIdx] += add;
      } else {
        const sub = Math.min(-delta, next[doorIdx]);
        if (sub <= 0) return prev;
        next[doorIdx] -= sub;
      }
      audio.coinMove();
      return next;
    });
  };

  const putAllOnDoor = (doorIdx: number) => {
    if (phase !== 'betting') return;
    const next: [number, number, number, number] = [0, 0, 0, 0];
    next[doorIdx] = TOTAL_COINS;
    setBets(next);
    audio.coinMove();
  };

  const handleOpenTrapdoors = useCallback(() => {
    if (phase !== 'betting' || coinsRemaining > 0 || nonEmptyDoors > 3) return;
    setPhase('dropping');
    setTimerRunning(false);
    audio.tensionLock();

    const wrongDoors = [0, 1, 2, 3].filter((i) => i !== round.correctIndex);

    wrongDoors.forEach((door, step) => {
      window.setTimeout(() => {
        setOpenedDoors((prev) => [...prev, door]);
        audio.trapdoorDrop();
      }, (step + 1) * 750);
    });

    window.setTimeout(() => {
      setPhase('done');
      const surviving = bets[round.correctIndex];
      const earned = surviving * POINTS_PER_COIN;
      if (earned > 0) {
        onAwardPoints(activeTeam.id, earned);
        audio.correct();
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#F5C542', '#10B981', '#FDE68A'],
        });
      } else {
        audio.wrong();
      }
    }, wrongDoors.length * 750 + 550);
  }, [phase, coinsRemaining, nonEmptyDoors, round.correctIndex, bets, activeTeam.id, onAwardPoints]);

  const handleNextRound = useCallback(() => {
    audio.click();
    onNextTeam();
    if (roundIdx + 1 < shuffledRounds.length) {
      resetRound(roundIdx + 1);
    } else {
      setShuffledRounds(shuffleAtrapaRounds(sourceRounds));
      resetRound(0);
    }
  }, [onNextTeam, resetRound, roundIdx, shuffledRounds.length, sourceRounds]);

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'toggleTimer', label: timerRunning ? 'Pausar 45s' : 'Iniciar 45s', tone: 'sky' },
      { id: 'drop', label: '¡Abrir trampillas!', tone: 'emerald' },
      { id: 'nextRound', label: 'Siguiente ronda + Turno', tone: 'amber' },
    ];
    onSyncTeacher({
      gameId: 'atrapa',
      gameTitle: `Prueba 4 · ${gameTitle}`,
      roundLabel: `Ronda ${roundIdx + 1} de ${shuffledRounds.length} · ${round.category}`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: round.question,
      secretAnswer: `TRAMPILLA SEGURA → ${LETTERS[round.correctIndex]}: ${round.options[round.correctIndex]}`,
      extraInfo: `Apuesta actual: A(${bets[0]}) · B(${bets[1]}) · C(${bets[2]}) · D(${bets[3]})`,
      explanation: round.explanation,
      citation: round.citation,
      actions,
    });
  }, [roundIdx, round, activeTeam, bets, timerRunning, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'toggleTimer') setTimerRunning((v) => !v);
      if (actionId === 'drop') handleOpenTrapdoors();
      if (actionId === 'nextRound') handleNextRound();
    });
  }, [registerCommandHandler, handleOpenTrapdoors, handleNextRound]);

  const survivingCoins = bets[round.correctIndex];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/40">
              Prueba 4 · Atrapa un Millón
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Ronda {roundIdx + 1} de {shuffledRounds.length} · {round.category}
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleReshuffleAll}
            className="flex h-8 items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200 cursor-pointer"
            title="Barajar de nuevo las rondas y trampillas"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Barajar
          </button>
          {shuffledRounds.map((r, i) => (
            <button
              key={r.id}
              onClick={() => resetRound(i)}
              className={`h-8 w-8 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                i === roundIdx
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 dark:bg-emerald-400 dark:text-slate-950'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Top Info + Coin Pool + Timer */}
      <div className="studio-card gold-border mb-5 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
              Equipo apostando:{' '}
              <strong className="text-amber-700 dark:text-amber-300">
                {activeTeam.emoji} {activeTeam.name}
              </strong>
            </span>

            <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 dark:border-amber-400/40 dark:bg-amber-400/15">
              <Coins className="h-5 w-5 text-amber-600 dark:text-amber-300" />
              <span className="text-xs font-bold text-amber-900 dark:text-amber-100">Por repartir:</span>
              <span className="font-mono-num text-xl font-black text-amber-700 dark:text-amber-300">
                {coinsRemaining} / {TOTAL_COINS}
              </span>
              <span className="text-xs font-semibold text-amber-800/80 dark:text-amber-200/80">(50 pts/talento)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`font-mono-num rounded-xl border px-4 py-2 text-xl font-black ${
                timeLeft <= 10 && timerRunning
                  ? 'border-rose-400 bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-100 text-sky-700 dark:border-white/15 dark:bg-slate-950/70 dark:text-sky-300'
              }`}
            >
              {String(timeLeft).padStart(2, '0')}s
            </div>
            <button
              onClick={() => setTimerRunning((v) => !v)}
              disabled={phase !== 'betting'}
              className="flex h-11 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-black text-slate-950 transition hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timerRunning ? 'Pausar' : 'Reloj'}
            </button>
            <button
              onClick={() => resetRound(roundIdx)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
              title="Reiniciar apuestas"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Question */}
        <h2 className="font-display mt-5 text-center text-2xl font-black leading-snug text-slate-900 dark:text-white sm:text-3xl">
          {round.question}
        </h2>
        <p className="mt-2 text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Regla oficial: repartid los 10 talentos dejando siempre al menos 1 trampilla vacía
        </p>

        {/* 4 Animated Trapdoors */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {round.options.map((opt, idx) => {
            const coins = bets[idx];
            const isOpened = openedDoors.includes(idx);
            const isWinner = phase === 'done' && idx === round.correctIndex;
            const blockedFourthDoor = coins === 0 && nonEmptyDoors >= 3;

            return (
              <div
                key={idx}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 p-4 transition-all duration-500 ${
                  isOpened
                    ? 'trapdoor-open border-rose-400 bg-rose-100/80 dark:border-rose-500/60 dark:bg-rose-950/40'
                    : isWinner
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400 shadow-xl dark:border-emerald-400 dark:bg-emerald-500/20'
                      : coins > 0
                        ? 'border-amber-400 bg-amber-50/70 shadow-md dark:border-amber-400/70 dark:bg-slate-900/90'
                        : 'border-slate-200 bg-slate-50/90 dark:border-white/15 dark:bg-slate-900/60'
                }`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={`font-display flex h-9 w-9 items-center justify-center rounded-xl text-base font-black ${
                        isWinner
                          ? 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950'
                          : isOpened
                            ? 'bg-rose-500 text-white'
                            : 'bg-amber-200/80 text-amber-900 dark:bg-amber-400/20 dark:text-amber-300'
                      }`}
                    >
                      {LETTERS[idx]}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isOpened ? '¡ABISMADA!' : isWinner ? '¡SALVADA!' : 'Trampilla'}
                    </span>
                  </div>

                  <p className="min-h-[68px] text-base font-extrabold leading-snug text-slate-900 dark:text-white sm:text-lg">
                    {opt}
                  </p>
                </div>

                {/* Visual Gold Coin Stack */}
                <div className="my-4 flex min-h-[72px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/10 dark:bg-slate-950/70">
                  {coins > 0 ? (
                    <>
                      <div className="mx-auto grid max-w-[160px] grid-cols-5 justify-items-center gap-1.5">
                        {Array.from({ length: coins }).map((_, c) => (
                          <span
                            key={c}
                            className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-black shadow ${
                              isOpened
                                ? 'border-rose-400 bg-rose-200 text-rose-700 line-through dark:bg-rose-500/40 dark:text-rose-200'
                                : 'border-yellow-200 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="font-mono-num mt-1.5 text-sm font-black text-amber-700 dark:text-amber-300">
                        {coins} {coins === 1 ? 'talento' : 'talentos'} ({coins * POINTS_PER_COIN} pts)
                      </span>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                      {blockedFourthDoor ? 'Debe quedar vacía' : '0 talentos'}
                    </span>
                  )}
                </div>

                {/* Bet Controls */}
                {phase === 'betting' && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => adjustBet(idx, -1)}
                      disabled={coins === 0}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-rose-100 hover:text-rose-700 disabled:opacity-30 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-rose-500/30 cursor-pointer"
                      aria-label="Quitar 1 talento"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => adjustBet(idx, 1)}
                      disabled={coinsRemaining === 0 || blockedFourthDoor}
                      className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-amber-400 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:opacity-30 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      +1
                    </button>
                    <button
                      onClick={() => putAllOnDoor(idx)}
                      className="h-10 rounded-xl border border-amber-300 bg-amber-100 px-2.5 text-[11px] font-black uppercase text-amber-900 transition hover:bg-amber-200 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:bg-amber-400/30 cursor-pointer"
                      title="Apostar los 10 talentos aquí"
                    >
                      Todo
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Big Drop Button */}
        {phase === 'betting' && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleOpenTrapdoors}
              disabled={!canDrop}
              className={`flex items-center gap-2.5 rounded-2xl px-8 py-4 text-base font-black transition ${
                canDrop
                  ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-slate-950 shadow-xl shadow-emerald-500/25 hover:scale-[1.02] cursor-pointer'
                  : 'border border-slate-300 bg-slate-200 text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-400 cursor-not-allowed'
              }`}
            >
              {canDrop ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              {canDrop
                ? '¡BLOQUEAR APUESTAS Y ABRIR TRAMPILLAS!'
                : `Coloca los ${coinsRemaining} talentos restantes para abrir`}
            </button>
          </div>
        )}

        {phase === 'done' && (
          <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-center dark:border-emerald-400/40 dark:bg-emerald-500/15">
            <p className="font-display text-lg font-black text-emerald-950 dark:text-white sm:text-xl">
              {survivingCoins > 0
                ? `🎉 ¡${activeTeam.name} salva ${survivingCoins} talentos y suma +${survivingCoins * POINTS_PER_COIN} puntos!`
                : `💨 ¡Las trampillas se tragaron todo el tesoro! 0 puntos en esta ronda.`}
            </p>
          </div>
        )}
      </div>

      {phase === 'done' && (
        <div className="mb-5">
          <LearningPill
            title="Tesoro descubierto · ¿Sabías qué…?"
            explanation={round.explanation}
            citation={round.citation}
          />
        </div>
      )}

      {/* Footer Nav */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={handleNextRound}
          className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Siguiente ronda y pasar turno
        </button>

        <button
          onClick={() => {
            onMarkComplete();
            onGoNextGame();
          }}
          className="flex items-center gap-2 rounded-2xl border border-purple-300 bg-purple-50 px-6 py-3.5 text-sm font-black text-purple-900 transition hover:bg-purple-100 dark:border-purple-400/40 dark:bg-purple-500/20 dark:text-purple-100 dark:hover:bg-purple-500/30 cursor-pointer"
        >
          Pasar a Prueba 5: Cifras y Letras
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
