import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  Clock,
  Eye,
  EyeOff,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { ROSCO_SETS } from '../data/rosco';
import type { TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';

interface RoscoGameProps {
  teams: Team[];
  activeTeamIndex: number;
  onAwardPoints: (teamId: string, points: number) => void;
  onNextTeam: () => void;
  onMarkComplete: () => void;
  onGoToGala: () => void;
  onSyncTeacher: (state: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => void;
  registerCommandHandler: (handler: (actionId: string) => void) => void;
}

type LetterStatus = 'pending' | 'correct' | 'wrong' | 'pasapalabra';
type RoscoMode = 'relevos' | 'duelo';

interface RoscoRuntime {
  statuses: LetterStatus[];
  currentIdx: number;
  timeLeft: number;
  lastFeedback: { word: string; note: string; ok: boolean } | null;
}

const POINTS_PER_CORRECT = 50;

function createInitialRuntime(seconds: number): RoscoRuntime {
  return {
    statuses: Array(25).fill('pending'),
    currentIdx: 0,
    timeLeft: seconds,
    lastFeedback: null,
  };
}

function findNextPlayableIndex(statuses: LetterStatus[], fromIdx: number): number | null {
  const n = statuses.length;
  for (let offset = 1; offset <= n; offset++) {
    const idx = (fromIdx + offset) % n;
    if (statuses[idx] === 'pending' || statuses[idx] === 'pasapalabra') {
      return idx;
    }
  }
  return null;
}

export const RoscoGame: React.FC<RoscoGameProps> = ({
  teams,
  activeTeamIndex,
  onAwardPoints,
  onNextTeam,
  onMarkComplete,
  onGoToGala,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  const [mode, setMode] = useState<RoscoMode>('relevos');
  const [initialSeconds, setInitialSeconds] = useState<number>(150); // 0 = sin reloj
  const [activeRoscoIdx, setActiveRoscoIdx] = useState<0 | 1>(0);
  const [runtimes, setRuntimes] = useState<[RoscoRuntime, RoscoRuntime]>([
    createInitialRuntime(150),
    createInitialRuntime(150),
  ]);
  const [running, setRunning] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);

  const roscoSet = ROSCO_SETS[activeRoscoIdx];
  const rt = runtimes[activeRoscoIdx];
  const currentItem = roscoSet.items[rt.currentIdx];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  const correctCount = useMemo(
    () => rt.statuses.filter((s) => s === 'correct').length,
    [rt.statuses]
  );
  const wrongCount = useMemo(
    () => rt.statuses.filter((s) => s === 'wrong').length,
    [rt.statuses]
  );
  const remainingCount = 25 - correctCount - wrongCount;
  const isFinished = remainingCount === 0 || (initialSeconds > 0 && rt.timeLeft === 0);

  // Timer effect
  useEffect(() => {
    if (!running || initialSeconds === 0 || isFinished) return;
    const interval = window.setInterval(() => {
      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [{ ...prev[0] }, { ...prev[1] }];
        const cur = copy[activeRoscoIdx];
        if (cur.timeLeft <= 1) {
          cur.timeLeft = 0;
          setRunning(false);
          audio.boom();
          return copy;
        }
        if (cur.timeLeft <= 11) {
          audio.tick(true);
        }
        cur.timeLeft -= 1;
        return copy;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, initialSeconds, isFinished, activeRoscoIdx]);

  const applyReset = useCallback(
    (newSeconds: number, resetBoth = true) => {
      setRunning(false);
      setRevealAnswer(false);
      setInitialSeconds(newSeconds);
      setRuntimes((prev) => {
        if (resetBoth) {
          return [createInitialRuntime(newSeconds), createInitialRuntime(newSeconds)];
        }
        const copy: [RoscoRuntime, RoscoRuntime] = [prev[0], prev[1]];
        copy[activeRoscoIdx] = createInitialRuntime(newSeconds);
        return copy;
      });
    },
    [activeRoscoIdx]
  );

  const handleJudge = useCallback(
    (verdict: 'correct' | 'pasapalabra' | 'wrong') => {
      if (isFinished) return;

      const curItem = ROSCO_SETS[activeRoscoIdx].items[rt.currentIdx];
      let completedAllCorrect = false;

      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [
          { ...prev[0], statuses: [...prev[0].statuses] },
          { ...prev[1], statuses: [...prev[1].statuses] },
        ];
        const cur = copy[activeRoscoIdx];
        cur.statuses[cur.currentIdx] = verdict;

        if (verdict === 'correct') {
          cur.lastFeedback = { word: curItem.answer, note: curItem.note, ok: true };
        } else if (verdict === 'wrong') {
          cur.lastFeedback = { word: curItem.answer, note: curItem.note, ok: false };
        } else {
          cur.lastFeedback = null;
        }

        const nextIdx = findNextPlayableIndex(cur.statuses, cur.currentIdx);
        if (nextIdx !== null) {
          cur.currentIdx = nextIdx;
        } else {
          setRunning(false);
          if (cur.statuses.every((s) => s === 'correct')) {
            completedAllCorrect = true;
          }
        }
        return copy;
      });

      setRevealAnswer(false);

      if (verdict === 'correct') {
        onAwardPoints(activeTeam.id, POINTS_PER_CORRECT);
        audio.correct();
        if (completedAllCorrect) {
          audio.fanfare();
          confetti({ particleCount: 160, spread: 120, origin: { y: 0.5 } });
        }
      } else if (verdict === 'wrong') {
        audio.wrong();
        setRunning(false);
        if (mode === 'relevos') {
          onNextTeam();
        } else {
          // Duelo: switch to the other Rosco & team
          setActiveRoscoIdx((i) => (i === 0 ? 1 : 0));
          onNextTeam();
        }
      } else {
        audio.pasapalabra();
        setRunning(false);
        if (mode === 'relevos') {
          onNextTeam();
        } else {
          setActiveRoscoIdx((i) => (i === 0 ? 1 : 0));
          onNextTeam();
        }
      }
    },
    [isFinished, activeRoscoIdx, rt.currentIdx, onAwardPoints, activeTeam.id, mode, onNextTeam]
  );

  // Keyboard shortcuts for smooth classroom moderation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        handleJudge('correct');
      } else if (key === 'p') {
        e.preventDefault();
        handleJudge('pasapalabra');
      } else if (key === 'f') {
        e.preventDefault();
        handleJudge('wrong');
      } else if (key === 'r') {
        e.preventDefault();
        setRevealAnswer((v) => !v);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (!isFinished) setRunning((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleJudge, isFinished]);

  // Sync to Teacher Dual Screen
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'correct', label: 'Acierto (+50)', tone: 'emerald' },
      { id: 'pasapalabra', label: 'Pasapalabra', tone: 'amber' },
      { id: 'wrong', label: 'Fallo', tone: 'rose' },
      { id: 'toggleTimer', label: running ? 'Pausar reloj' : 'Iniciar reloj', tone: 'sky' },
    ];
    onSyncTeacher({
      gameId: 'rosco',
      gameTitle: `Prueba 6 · El Rosco (${roscoSet.name})`,
      roundLabel: `Letra ${currentItem.letter} (${currentItem.mode === 'empieza' ? 'Empieza por' : 'Contiene la'}) · Aciertos: ${correctCount}/25`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: currentItem.definition,
      secretAnswer: currentItem.answer.toUpperCase(),
      extraInfo: `Nota rápida: ${currentItem.note}`,
      explanation: currentItem.note,
      actions,
    });
  }, [roscoSet.name, currentItem, correctCount, activeTeam, running, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'correct') handleJudge('correct');
      if (actionId === 'pasapalabra') handleJudge('pasapalabra');
      if (actionId === 'wrong') handleJudge('wrong');
      if (actionId === 'toggleTimer') setRunning((v) => !v);
    });
  }, [registerCommandHandler, handleJudge]);

  const jumpToLetter = (idx: number) => {
    setRuntimes((prev) => {
      const copy: [RoscoRuntime, RoscoRuntime] = [{ ...prev[0] }, { ...prev[1] }];
      copy[activeRoscoIdx].currentIdx = idx;
      return copy;
    });
    setRevealAnswer(false);
    audio.click();
  };

  return (
    <div className="mx-auto max-w-[1520px] px-4 py-4 sm:px-6">
      {/* Top Control Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-cyan-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-cyan-800 ring-1 ring-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-300 dark:ring-cyan-400/40">
              Prueba 6 · Gran Final · Pasapalabra
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              +50 pts por acierto · Atajos: A (Acierto) · P (Pasapalabra) · F (Fallo) · Espacio (Reloj)
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            El Rosco de Navidad
          </h1>
        </div>

        {/* Mode & Rosco Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-extrabold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            <button
              onClick={() => {
                setMode('relevos');
                setRunning(false);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                mode === 'relevos'
                  ? 'bg-sky-500 text-white dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Relevos (todos)
            </button>
            <button
              onClick={() => {
                setMode('duelo');
                setRunning(false);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                mode === 'duelo'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Duelo (2 Roscos)
            </button>
          </div>

          {/* Rosco 1 vs Rosco 2 tabs */}
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-extrabold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            {ROSCO_SETS.map((set, idx) => (
              <button
                key={set.id}
                onClick={() => {
                  setActiveRoscoIdx(idx as 0 | 1);
                  setRunning(false);
                  setRevealAnswer(false);
                }}
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                  activeRoscoIdx === idx
                    ? idx === 0
                      ? 'bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {idx === 0 ? 'Rosco Azul' : 'Rosco Dorado'} ({runtimes[idx].statuses.filter((s) => s === 'correct').length}/25)
              </button>
            ))}
          </div>

          {/* Timer preset selector */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            <Clock className="ml-1.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            {[120, 150, 180, 0].map((sec) => (
              <button
                key={sec}
                onClick={() => applyReset(sec, false)}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${
                  initialSeconds === sec
                    ? 'bg-slate-900 text-white dark:bg-white/20 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {sec === 0 ? '∞' : `${sec}s`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Rosco Arena */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left/Center: Circular A-Z Wheel */}
        <div className="flex flex-col items-center justify-center lg:col-span-7">
          <div className="relative h-[430px] w-[430px] max-w-full sm:h-[540px] sm:w-[540px]">
            {/* Outer subtle halo */}
            <div
              className={`pointer-events-none absolute inset-6 rounded-full border-2 ${
                activeRoscoIdx === 0 ? 'border-sky-400/20' : 'border-amber-400/25'
              }`}
            />

            {/* 25 Letters in exact circle */}
            {roscoSet.items.map((item, idx) => {
              const angle = (idx / 25) * 2 * Math.PI - Math.PI / 2;
              const radiusPct = 44.5;
              const leftPct = 50 + radiusPct * Math.cos(angle);
              const topPct = 50 + radiusPct * Math.sin(angle);
              const st = rt.statuses[idx];
              const isCurrent = idx === rt.currentIdx && !isFinished;

              let circleStyle =
                activeRoscoIdx === 0
                  ? 'border-sky-300/70 bg-gradient-to-b from-sky-500 to-blue-700 text-white'
                  : 'border-amber-300/80 bg-gradient-to-b from-amber-400 to-orange-600 text-slate-950';

              if (st === 'correct') {
                circleStyle =
                  'border-emerald-200 bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950';
              } else if (st === 'wrong') {
                circleStyle =
                  'border-rose-300 bg-gradient-to-b from-rose-500 to-rose-700 text-white';
              } else if (st === 'pasapalabra') {
                circleStyle =
                  'border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950';
              }

              return (
                <button
                  key={item.letter}
                  onClick={() => jumpToLetter(idx)}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`font-display absolute flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-black shadow-lg transition-all sm:h-11 sm:w-11 sm:text-base cursor-pointer ${circleStyle} ${
                    isCurrent ? 'animate-rosco-active z-20 scale-125 ring-4 ring-white' : 'z-10 hover:scale-110'
                  }`}
                  title={`${item.letter}: ${item.mode === 'empieza' ? 'Empieza por' : 'Contiene la'} ${item.letter}`}
                >
                  {item.letter}
                </button>
              );
            })}

            {/* Center Hub inside the Rosco */}
            <div className="absolute inset-[17%] flex flex-col items-center justify-center rounded-full border border-slate-200 bg-white/95 p-5 text-center shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#080f28]/90">
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-800 dark:bg-white/10 dark:text-amber-300">
                {activeTeam.emoji} {activeTeam.name}
              </span>

              {!isFinished ? (
                <>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-display flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-500 text-2xl font-black text-slate-950 shadow-lg">
                      {currentItem.letter}
                    </span>
                    <span className="text-left text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      {currentItem.mode === 'empieza' ? 'Empieza por' : 'Contiene la'}
                      <strong className="block text-base text-slate-900 dark:text-white">
                        letra {currentItem.letter}
                      </strong>
                    </span>
                  </div>

                  <p className="mt-3 max-w-[310px] text-sm font-bold leading-snug text-slate-800 dark:text-white sm:text-lg">
                    {currentItem.definition}
                  </p>

                  {revealAnswer && (
                    <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-black tracking-wide text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200">
                      {currentItem.answer.toUpperCase()}
                    </div>
                  )}
                </>
              ) : (
                <div className="my-2">
                  <p className="font-display text-2xl font-black text-amber-700 dark:text-amber-300">
                    ¡ROSCO COMPLETADO!
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300">
                    {correctCount} aciertos · {wrongCount} fallos
                  </p>
                </div>
              )}

              {/* Score + Clock Badges inside Center */}
              <div className="mt-4 flex items-center gap-3">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-center dark:border-emerald-400/40 dark:bg-emerald-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Aciertos
                  </span>
                  <span className="font-mono-num text-xl font-black text-emerald-950 dark:text-white">
                    {correctCount}
                  </span>
                </div>

                <div
                  className={`rounded-xl border px-3.5 py-1.5 text-center ${
                    initialSeconds > 0 && rt.timeLeft <= 15
                      ? 'border-rose-400 bg-rose-100 dark:bg-rose-500/20'
                      : 'border-sky-300 bg-sky-50 dark:border-sky-400/40 dark:bg-sky-500/15'
                  }`}
                >
                  <span className="block text-[9px] font-extrabold uppercase text-sky-700 dark:text-sky-300">
                    Tiempo
                  </span>
                  <span className="font-mono-num text-xl font-black text-slate-900 dark:text-white">
                    {initialSeconds === 0 ? '∞' : `${rt.timeLeft}s`}
                  </span>
                </div>

                <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-center dark:border-rose-400/35 dark:bg-rose-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-rose-700 dark:text-rose-300">
                    Fallos
                  </span>
                  <span className="font-mono-num text-xl font-black text-rose-950 dark:text-white">
                    {wrongCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Big Moderator Controls + Feedback + Finish */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="studio-card gold-border rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  Mesa del Presentador
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {roscoSet.name} · Quedan {remainingCount} letras
                </p>
              </div>
              <button
                onClick={() => setRevealAnswer((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
                title="Mostrar u ocultar respuesta en pantalla (Tecla R)"
              >
                {revealAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {revealAnswer ? 'Ocultar (R)' : 'Ver palabra (R)'}
              </button>
            </div>

            {/* Play/Pause Clock */}
            {initialSeconds > 0 && (
              <button
                onClick={() => setRunning((v) => !v)}
                disabled={isFinished}
                className={`mb-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black transition disabled:opacity-40 cursor-pointer ${
                  running
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                }`}
              >
                {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                {running ? 'PAUSAR TIEMPO (Espacio)' : '¡ARRANCAR RELOJ! (Espacio)'}
              </button>
            )}

            {/* Big 3 Verdict Buttons */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                onClick={() => handleJudge('correct')}
                disabled={isFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 py-5 text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <Check className="h-7 w-7 stroke-[3]" />
                <span className="font-display text-sm font-black uppercase">Acierto</span>
                <span className="text-[11px] font-bold opacity-80">Tecla A · +50</span>
              </button>

              <button
                onClick={() => handleJudge('pasapalabra')}
                disabled={isFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-5 text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <FastForward className="h-7 w-7 stroke-[2.5]" />
                <span className="font-display text-sm font-black uppercase">Pasapalabra</span>
                <span className="text-[11px] font-bold opacity-80">Tecla P · Turno</span>
              </button>

              <button
                onClick={() => handleJudge('wrong')}
                disabled={isFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 px-4 py-5 text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <X className="h-7 w-7 stroke-[3]" />
                <span className="font-display text-sm font-black uppercase">Fallo</span>
                <span className="text-[11px] font-bold opacity-85">Tecla F · Turno</span>
              </button>
            </div>

            {/* Last word learning feedback */}
            {rt.lastFeedback && (
              <div
                className={`mt-4 rounded-2xl border p-3.5 ${
                  rt.lastFeedback.ok
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-400/35 dark:bg-emerald-500/10'
                    : 'border-rose-300 bg-rose-50 dark:border-rose-400/35 dark:bg-rose-500/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-extrabold uppercase tracking-wider ${
                      rt.lastFeedback.ok
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {rt.lastFeedback.ok ? '✓ Último acierto' : '✕ La palabra era'}
                  </span>
                  <span className="font-display text-base font-black text-slate-900 dark:text-white">
                    {rt.lastFeedback.word.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {rt.lastFeedback.note}
                </p>
              </div>
            )}

            {/* Utility row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
              <button
                onClick={() => applyReset(initialSeconds, false)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar este Rosco
              </button>

              <button
                onClick={() => {
                  onMarkComplete();
                  onGoToGala();
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105 cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                Ir al Podio y Gala Final
              </button>
            </div>
          </div>

          {/* Mini Rosco Progress Guide */}
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 text-xs text-slate-700 shadow-xs dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300">
            <p className="font-bold text-amber-700 dark:text-amber-300">💡 Cómo aprovechar el Rosco en clase:</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-400">
              <li>
                <strong>Modo Relevos:</strong> todos los equipos compiten sobre el mismo rosco; al
                decir <em>Pasapalabra</em> o fallar, pasa el turno al siguiente equipo.
              </li>
              <li>
                <strong>Modo Duelo:</strong> usa los 2 roscos distintos (50 palabras sin repetir)
                para un cara a cara final entre dos mitades de la clase.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
