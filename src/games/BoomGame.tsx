import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Bomb,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Shuffle,
  Timer,
} from 'lucide-react';
import type { BoomRound, BoomWire, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleBoomRounds } from '../utils/shuffle';
import { LearningPill } from '../components/LearningPill';

interface BoomGameProps {
  rounds: BoomRound[];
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

const WIRE_STYLES: Record<
  BoomWire['color'],
  { bg: string; border: string; cable: string; text: string; badge: string }
> = {
  red: {
    bg: 'bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-500/15 dark:hover:bg-rose-500/25',
    border: 'border-rose-300 dark:border-rose-400/50',
    cable: 'from-rose-400 via-rose-500 to-rose-700',
    text: 'text-rose-950 dark:text-rose-100',
    badge: 'bg-rose-500 text-white',
  },
  blue: {
    bg: 'bg-sky-50 hover:bg-sky-100/90 dark:bg-sky-500/15 dark:hover:bg-sky-500/25',
    border: 'border-sky-300 dark:border-sky-400/50',
    cable: 'from-sky-400 via-blue-500 to-blue-700',
    text: 'text-sky-950 dark:text-sky-100',
    badge: 'bg-sky-500 text-white dark:text-slate-950',
  },
  emerald: {
    bg: 'bg-emerald-50 hover:bg-emerald-100/90 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25',
    border: 'border-emerald-300 dark:border-emerald-400/50',
    cable: 'from-emerald-400 via-emerald-500 to-teal-700',
    text: 'text-emerald-950 dark:text-emerald-100',
    badge: 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950',
  },
  amber: {
    bg: 'bg-amber-50 hover:bg-amber-100/90 dark:bg-amber-500/15 dark:hover:bg-amber-500/25',
    border: 'border-amber-300 dark:border-amber-400/50',
    cable: 'from-amber-400 via-amber-500 to-orange-600',
    text: 'text-amber-950 dark:text-amber-100',
    badge: 'bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-950',
  },
};

const ROUND_SECONDS = 45;

export const BoomGame: React.FC<BoomGameProps> = ({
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
  const [shuffledRounds, setShuffledRounds] = useState<BoomRound[]>(() =>
    shuffleBoomRounds(sourceRounds)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [cutWires, setCutWires] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'defused' | 'exploded'>('playing');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const round = shuffledRounds[roundIdx] ?? shuffledRounds[0];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const trapWire = round.wires.find((w) => w.isTrap)!;

  const resetRound = useCallback((idx: number) => {
    setRoundIdx(idx);
    setCutWires([]);
    setStatus('playing');
    setTimeLeft(ROUND_SECONDS);
    setTimerRunning(false);
    setShowHint(false);
  }, []);

  const handleReshuffleAll = () => {
    audio.coinMove();
    setShuffledRounds(shuffleBoomRounds(sourceRounds));
    resetRound(0);
  };

  // Countdown timer
  useEffect(() => {
    if (!timerRunning || status !== 'playing') return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setStatus('exploded');
          setTimerRunning(false);
          audio.boom();
          return 0;
        }
        audio.tick(prev <= 10);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, status]);

  const handleCutWire = useCallback(
    (wire: BoomWire) => {
      if (status !== 'playing' || cutWires.includes(wire.id)) return;

      if (wire.isTrap) {
        setCutWires((prev) => [...prev, wire.id]);
        setStatus('exploded');
        setTimerRunning(false);
        audio.boom();
        confetti({
          particleCount: 70,
          spread: 110,
          origin: { y: 0.55 },
          colors: ['#f43f5e', '#fb923c', '#ffffff'],
        });
        return;
      }

      const nextCut = [...cutWires, wire.id];
      setCutWires(nextCut);

      // Award 100 pts per safe wire cut
      onAwardPoints(activeTeam.id, 100);

      if (nextCut.length === 3) {
        // Defused! Bonus +100
        setStatus('defused');
        setTimerRunning(false);
        onAwardPoints(activeTeam.id, 100);
        audio.correct();
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#F5C542', '#10B981', '#38BDF8'],
        });
      } else {
        audio.wireCut();
      }
    },
    [status, cutWires, activeTeam.id, onAwardPoints]
  );

  const handleNextRound = useCallback(() => {
    audio.click();
    onNextTeam();
    if (roundIdx + 1 < shuffledRounds.length) {
      resetRound(roundIdx + 1);
    } else {
      setShuffledRounds(shuffleBoomRounds(sourceRounds));
      resetRound(0);
    }
  }, [roundIdx, shuffledRounds.length, sourceRounds, onNextTeam, resetRound]);

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'toggleTimer', label: timerRunning ? 'Pausar reloj' : 'Iniciar reloj', tone: 'sky' },
      { id: 'nextRound', label: 'Siguiente bomba + Turno', tone: 'amber' },
    ];
    onSyncTeacher({
      gameId: 'boom',
      gameTitle: `Prueba 1 · ${gameTitle}`,
      roundLabel: `Bomba ${roundIdx + 1} de ${shuffledRounds.length} (${round.category})`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: round.question,
      secretAnswer: `NO CORTAR (TRAMPA): "${trapWire.label}"`,
      extraInfo: `Cables seguros cortados: ${cutWires.filter((id) => id !== trapWire.id).length}/3 · Estado: ${status}`,
      explanation: round.explanation,
      citation: round.citation,
      actions,
    });
  }, [roundIdx, round, activeTeam, trapWire, cutWires, status, timerRunning, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'toggleTimer') setTimerRunning((v) => !v);
      if (actionId === 'nextRound') handleNextRound();
    });
  }, [registerCommandHandler, handleNextRound]);

  return (
    <div
      className={`mx-auto max-w-[1440px] px-4 py-5 sm:px-6 ${
        status === 'exploded' ? 'animate-boom-shake' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-rose-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-rose-700 ring-1 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:ring-rose-500/40">
              Prueba 1 · ¡Boom!
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Bomba {roundIdx + 1} de {shuffledRounds.length} · {round.category}
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle}
          </h1>
        </div>

        {/* Round Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleReshuffleAll}
            className="flex h-8 items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-400/35 dark:bg-rose-500/15 dark:text-rose-200 cursor-pointer"
            title="Barajar de nuevo todas las bombas y cables"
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
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Bomb Visual & Clock */}
        <div className="studio-card relative flex flex-col items-center justify-between overflow-hidden rounded-3xl p-6 lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
              Turno: <strong className="text-amber-700 dark:text-amber-300">{activeTeam.emoji} {activeTeam.name}</strong>
            </span>
            <button
              onClick={() => setShowHint((v) => !v)}
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition hover:bg-slate-200 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              title="Solo profe: ver discretamente cuál es el cable trampa"
            >
              {showHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showHint ? 'Ocultar' : 'Profe'}
            </button>
          </div>

          {showHint && (
            <div className="mt-2 w-full rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-center text-xs font-bold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              Trampa (NO cortar): {trapWire.label}
            </div>
          )}

          {/* Animated Christmas Bomb */}
          <div className="my-6 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              {/* Fuse spark */}
              {status === 'playing' && (
                <div className="animate-spark absolute -top-7 right-6 flex items-center gap-1 text-amber-300">
                  <Flame className="h-9 w-9 fill-amber-400 text-rose-500 drop-shadow-[0_0_12px_rgba(251,146,60,0.9)]" />
                </div>
              )}

              <div
                className={`relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 shadow-2xl transition-all duration-300 ${
                  status === 'defused'
                    ? 'border-emerald-400 bg-gradient-to-br from-emerald-800 via-emerald-950 to-slate-950 shadow-emerald-500/30'
                    : status === 'exploded'
                      ? 'border-rose-500 bg-gradient-to-br from-rose-700 via-rose-950 to-slate-950 shadow-rose-500/40'
                      : timeLeft <= 10 && timerRunning
                        ? 'border-rose-400 bg-gradient-to-br from-slate-800 via-slate-900 to-black shadow-rose-500/40'
                        : 'border-amber-400/70 bg-gradient-to-br from-slate-800 via-slate-900 to-black shadow-amber-500/20'
                }`}
              >
                {status === 'defused' ? (
                  <>
                    <ShieldCheck className="h-14 w-14 text-emerald-300" />
                    <span className="font-display mt-1 text-sm font-black uppercase tracking-wider text-emerald-200">
                      ¡Desactivada!
                    </span>
                    <span className="text-xs font-bold text-emerald-300/90">+400 pts</span>
                  </>
                ) : status === 'exploded' ? (
                  <>
                    <Bomb className="h-14 w-14 text-rose-300" />
                    <span className="font-display mt-1 text-lg font-black uppercase tracking-wider text-rose-200">
                      ¡BOOOOM!
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                      Cuenta atrás
                    </span>
                    <span
                      className={`font-mono-num text-5xl font-black tracking-tight ${
                        timeLeft <= 10 ? 'text-rose-400' : 'text-amber-300'
                      }`}
                    >
                      {String(timeLeft).padStart(2, '0')}s
                    </span>
                    <span className="mt-1 text-xs font-bold text-slate-400">
                      Cables seguros: {cutWires.length}/3
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex w-full items-center gap-2">
            <button
              onClick={() => setTimerRunning((v) => !v)}
              disabled={status !== 'playing'}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition disabled:opacity-40 cursor-pointer ${
                timerRunning
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
              }`}
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timerRunning ? 'Pausar' : 'Activar reloj'}
            </button>
            <button
              onClick={() => resetRound(roundIdx)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
              title="Reiniciar esta bomba"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <Timer className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            +100 pts por cada cable seguro · +100 bonus si la desactivas
          </p>
        </div>

        {/* Right: Question + 4 Wires */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <div className="studio-card gold-border rounded-3xl p-6 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-700 dark:text-amber-300">
              {round.instruction}
            </p>
            <h2 className="font-display mt-2 text-2xl font-black leading-snug text-slate-900 dark:text-white sm:text-3xl">
              {round.question}
            </h2>

            {/* 4 Interactive Cables */}
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {round.wires.map((wire, idx) => {
                const isCut = cutWires.includes(wire.id);
                const style = WIRE_STYLES[wire.color];
                const revealedTrap = status !== 'playing' && wire.isTrap;

                return (
                  <button
                    key={wire.id}
                    onClick={() => handleCutWire(wire)}
                    disabled={status !== 'playing' || isCut}
                    className={`group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all ${
                      revealedTrap
                        ? 'border-rose-500 bg-rose-100 ring-2 ring-rose-400 dark:bg-rose-600/25 dark:ring-rose-400/60'
                        : isCut
                          ? 'border-emerald-400 bg-emerald-50 opacity-85 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:opacity-75'
                          : `${style.border} ${style.bg} hover:-translate-y-0.5 cursor-pointer`
                    }`}
                  >
                    {/* Cable visual bar */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex flex-1 items-center gap-2">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-black ${style.badge}`}
                        >
                          {idx + 1}
                        </span>
                        <div className="relative flex flex-1 items-center">
                          {isCut && !wire.isTrap ? (
                            <div className="flex w-full items-center gap-2">
                              <div className={`h-2.5 flex-1 rounded-l-full bg-gradient-to-r ${style.cable} opacity-50`} />
                              <span className="shrink-0 whitespace-nowrap text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                CORTADO ✓
                              </span>
                              <div className={`h-2.5 flex-1 rounded-r-full bg-gradient-to-r ${style.cable} opacity-50`} />
                            </div>
                          ) : (
                            <div className={`h-2.5 w-full rounded-full bg-gradient-to-r ${style.cable} shadow-sm`} />
                          )}
                        </div>
                      </div>

                      {!isCut && status === 'playing' && (
                        <Scissors className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-hover:-rotate-12 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white" />
                      )}
                      {isCut && !wire.isTrap && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {revealedTrap && (
                        <span className="rounded-md bg-rose-500 px-2 py-0.5 text-[10px] font-black uppercase text-white">
                          MITO / TRAMPA
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-lg font-extrabold leading-snug sm:text-xl ${
                        isCut && !wire.isTrap
                          ? 'text-emerald-800 line-through dark:text-emerald-200'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {wire.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Learning Pill on Resolution */}
          {status !== 'playing' && (
            <LearningPill
              title={
                status === 'defused'
                  ? '¡Bomba desactivada! ¿Sabías qué…?'
                  : '¡BOOM! El cable trampa era el mito…'
              }
              explanation={round.explanation}
              citation={round.citation}
            />
          )}

          {/* Footer Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleNextRound}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 cursor-pointer"
            >
              Siguiente bomba y pasar turno
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => {
                onMarkComplete();
                onGoNextGame();
              }}
              className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25 cursor-pointer"
            >
              Pasar a Prueba 2: La Ruleta
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
