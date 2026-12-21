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
  Shuffle,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import type { RoscoSet, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';

interface RoscoGameProps {
  roscoSets: [RoscoSet, RoscoSet];
  gameTitle: string;
  teams: Team[];
  onAwardPoints: (teamId: string, points: number) => void;
  onSelectTeam: (idx: number) => void;
  onMarkComplete: () => void;
  onGoToGala: () => void;
  onSyncTeacher: (state: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => void;
  registerCommandHandler: (handler: (actionId: string) => void) => void;
}

type LetterStatus = 'pending' | 'correct' | 'wrong' | 'pasapalabra';

interface RoscoRuntime {
  statuses: LetterStatus[];
  currentIdx: number;
  timeLeft: number;
  lastFeedback: { word: string; note: string; ok: boolean } | null;
}

const POINTS_PER_HIT = 50;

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

function randomizeRoscoOrder(sets: [RoscoSet, RoscoSet]): [RoscoSet, RoscoSet] {
  return Math.random() < 0.5 ? [sets[0], sets[1]] : [sets[1], sets[0]];
}

export const RoscoGame: React.FC<RoscoGameProps> = ({
  roscoSets: sourceSets,
  gameTitle,
  teams,
  onAwardPoints,
  onSelectTeam,
  onMarkComplete,
  onGoToGala,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  // Authentic TV Pasapalabra: 2 teams head-to-head, each with its own Rosco & clock!
  const [assignedSets, setAssignedSets] = useState<[RoscoSet, RoscoSet]>(() =>
    randomizeRoscoOrder(sourceSets)
  );
  const [duelTeamIndices, setDuelTeamIndices] = useState<[number, number]>([0, Math.min(1, teams.length - 1)]);
  const [activeSide, setActiveSide] = useState<0 | 1>(0); // 0 = Equipo Azul, 1 = Equipo Dorado
  const [initialSeconds, setInitialSeconds] = useState<number>(150);
  const [runtimes, setRuntimes] = useState<[RoscoRuntime, RoscoRuntime]>([
    createInitialRuntime(150),
    createInitialRuntime(150),
  ]);
  const [running, setRunning] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [winnerBonusAwarded, setWinnerBonusAwarded] = useState(false);

  // Keep duel team indices in bounds if teams list shrinks
  const safeIdx0 = Math.min(duelTeamIndices[0], teams.length - 1);
  const safeIdx1 = Math.min(duelTeamIndices[1], teams.length - 1);
  const duelTeams: [Team, Team] = [teams[safeIdx0] ?? teams[0], teams[safeIdx1] ?? teams[teams.length - 1]];

  const activeRosco = assignedSets[activeSide];
  const rt = runtimes[activeSide];
  const currentItem = activeRosco.items[rt.currentIdx];
  const activeTeam = duelTeams[activeSide];
  const activeTeamGlobalIdx = activeSide === 0 ? safeIdx0 : safeIdx1;
  const activeTeamDisplay = activeTeam.name.trim() || `Equipo ${activeTeamGlobalIdx + 1}`;

  // Sync active team highlight with global scoreboard bar
  useEffect(() => {
    onSelectTeam(activeTeamGlobalIdx);
  }, [activeTeamGlobalIdx, onSelectTeam]);

  const sideStats = useMemo(() => {
    return ([0, 1] as const).map((side) => {
      const r = runtimes[side];
      const correct = r.statuses.filter((s) => s === 'correct').length;
      const wrong = r.statuses.filter((s) => s === 'wrong').length;
      const remaining = 25 - correct - wrong;
      const finished = remaining === 0 || (initialSeconds > 0 && r.timeLeft === 0);
      return { correct, wrong, remaining, finished, timeLeft: r.timeLeft };
    });
  }, [runtimes, initialSeconds]);

  const currentSideFinished = sideStats[activeSide].finished;
  const otherSide = activeSide === 0 ? 1 : 0;
  const bothFinished = sideStats[0].finished && sideStats[1].finished;

  // Countdown clock for active side only
  useEffect(() => {
    if (!running || initialSeconds === 0 || currentSideFinished) return;
    const interval = window.setInterval(() => {
      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [{ ...prev[0] }, { ...prev[1] }];
        const cur = copy[activeSide];
        if (cur.timeLeft <= 1) {
          cur.timeLeft = 0;
          setRunning(false);
          audio.boom();
          // Automatically pass turn to other team if they still have time/letters
          if (!sideStats[otherSide].finished) {
            setActiveSide(otherSide);
          }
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
  }, [running, initialSeconds, currentSideFinished, activeSide, otherSide, sideStats]);

  const resetDuel = useCallback(
    (newSeconds: number, reshuffleSets = false) => {
      setRunning(false);
      setRevealAnswer(false);
      setWinnerBonusAwarded(false);
      setInitialSeconds(newSeconds);
      if (reshuffleSets) {
        setAssignedSets(randomizeRoscoOrder(sourceSets));
      }
      setActiveSide(0);
      setRuntimes([createInitialRuntime(newSeconds), createInitialRuntime(newSeconds)]);
    },
    [sourceSets]
  );

  const handleJudge = useCallback(
    (verdict: 'correct' | 'pasapalabra' | 'wrong') => {
      if (currentSideFinished) return;

      const curItem = assignedSets[activeSide].items[rt.currentIdx];
      let completedAllCorrect = false;
      let sideNowFinished = false;

      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [
          { ...prev[0], statuses: [...prev[0].statuses] },
          { ...prev[1], statuses: [...prev[1].statuses] },
        ];
        const cur = copy[activeSide];
        cur.statuses[cur.currentIdx] = verdict;

        if (verdict === 'correct' || verdict === 'wrong') {
          cur.lastFeedback = {
            word: curItem.answer,
            note: curItem.note,
            ok: verdict === 'correct',
          };
        } else {
          cur.lastFeedback = null;
        }

        const nextIdx = findNextPlayableIndex(cur.statuses, cur.currentIdx);
        if (nextIdx !== null) {
          cur.currentIdx = nextIdx;
        } else {
          sideNowFinished = true;
          setRunning(false);
          if (cur.statuses.every((s) => s === 'correct')) {
            completedAllCorrect = true;
          }
        }
        return copy;
      });

      setRevealAnswer(false);

      if (verdict === 'correct') {
        onAwardPoints(activeTeam.id, POINTS_PER_HIT);
        audio.correct();
        if (completedAllCorrect) {
          audio.fanfare();
          confetti({ particleCount: 160, spread: 120, origin: { y: 0.5 } });
        }
        if (sideNowFinished && !sideStats[otherSide].finished) {
          setActiveSide(otherSide);
        }
        return;
      }

      // Pasapalabra or Fallo: stop clock and switch turn to the opponent (like TV Pasapalabra!)
      if (verdict === 'pasapalabra') {
        audio.pasapalabra();
      } else {
        audio.wrong();
      }
      setRunning(false);
      if (!sideStats[otherSide].finished) {
        setActiveSide(otherSide);
      }
    },
    [
      currentSideFinished,
      assignedSets,
      activeSide,
      rt.currentIdx,
      onAwardPoints,
      activeTeam.id,
      sideStats,
      otherSide,
    ]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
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
        if (!currentSideFinished) setRunning((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleJudge, currentSideFinished]);

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'correct', label: 'Acierto (+50)', tone: 'emerald' },
      { id: 'pasapalabra', label: 'Pasapalabra (Cambiar equipo)', tone: 'amber' },
      { id: 'wrong', label: 'Fallo (Cambiar equipo)', tone: 'rose' },
      { id: 'toggleTimer', label: running ? 'Pausar reloj' : 'Iniciar reloj', tone: 'sky' },
    ];
    onSyncTeacher({
      gameId: 'rosco',
      gameTitle: `Prueba 6 · ${gameTitle} (${activeSide === 0 ? 'Equipo Azul' : 'Equipo Dorado'})`,
      roundLabel: `Letra ${currentItem.letter} (${currentItem.mode === 'empieza' ? 'Empieza por' : 'Contiene la'}) · ${sideStats[activeSide].correct}/25 aciertos`,
      activeTeamName: `${activeTeam.emoji} ${activeTeamDisplay}`,
      prompt: currentItem.definition,
      secretAnswer: currentItem.answer.toUpperCase(),
      extraInfo: `Nota: ${currentItem.note}`,
      explanation: currentItem.note,
      actions,
    });
  }, [
    gameTitle,
    activeSide,
    currentItem,
    sideStats,
    activeTeam.emoji,
    activeTeamDisplay,
    running,
    onSyncTeacher,
  ]);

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
      copy[activeSide].currentIdx = idx;
      return copy;
    });
    setRevealAnswer(false);
    audio.click();
  };

  // Duel winner logic (more correct hits, or fewer errors if tied)
  const duelWinnerSide: 0 | 1 | null = useMemo(() => {
    if (sideStats[0].correct > sideStats[1].correct) return 0;
    if (sideStats[1].correct > sideStats[0].correct) return 1;
    if (sideStats[0].wrong < sideStats[1].wrong) return 0;
    if (sideStats[1].wrong < sideStats[0].wrong) return 1;
    return null;
  }, [sideStats]);

  return (
    <div className="mx-auto max-w-[1520px] px-4 py-4 sm:px-6">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-cyan-800 ring-1 ring-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-300 dark:ring-cyan-400/40">
              <Swords className="h-3.5 w-3.5" />
              Prueba 6 · Gran Final · Duelo de 2 Equipos
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Atajos: A (Acierto) · P (Pasapalabra) · F (Fallo) · Espacio (Reloj) · R (Ver palabra)
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle}
          </h1>
        </div>

        {/* Timer & Reshuffle Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              audio.coinMove();
              resetDuel(initialSeconds, true);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-100 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200 cursor-pointer"
            title="Sortear de nuevo qué rosco toca a cada equipo y reiniciar el duelo"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Sortear Roscos
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            <Clock className="ml-1.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            {[120, 150, 180, 0].map((sec) => (
              <button
                key={sec}
                onClick={() => resetDuel(sec, false)}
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

      {/* TV PASAPALABRA HEAD-TO-HEAD DUEL BAR (ONLY 2 TEAMS) */}
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        {([0, 1] as const).map((side) => {
          const isTurn = activeSide === side;
          const team = duelTeams[side];
          const stat = sideStats[side];
          const isBlue = side === 0;
          const selectedGlobalIdx = side === 0 ? safeIdx0 : safeIdx1;

          return (
            <div
              key={side}
              onClick={() => {
                setRunning(false);
                setRevealAnswer(false);
                setActiveSide(side);
              }}
              className={`studio-card flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-all ${
                isTurn
                  ? isBlue
                    ? 'border-sky-500 bg-sky-50/90 shadow-lg shadow-sky-500/15 dark:border-sky-400 dark:bg-sky-950/60'
                    : 'border-amber-500 bg-amber-50/90 shadow-lg shadow-amber-500/15 dark:border-amber-400 dark:bg-amber-950/40'
                  : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-white/10'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                      isBlue
                        ? 'bg-sky-600 text-white'
                        : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isBlue ? 'Rosco Azul' : 'Rosco Dorado'}
                  </span>
                  {isTurn && (
                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      ● Jugando ahora
                    </span>
                  )}
                </div>

                {/* Team selector dropdown (in case user has >2 teams, picks which 2 face off!) */}
                <div className="mt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <span className="text-xl">{team.emoji}</span>
                  {teams.length > 2 ? (
                    <select
                      value={selectedGlobalIdx}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setDuelTeamIndices((prev) =>
                          side === 0 ? [val, prev[1]] : [prev[0], val]
                        );
                      }}
                      className="font-display max-w-[240px] truncate rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-black text-slate-900 outline-none focus:border-sky-500 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    >
                      {teams.map((t, i) => (
                        <option key={t.id} value={i}>
                          {t.name.trim() || `Equipo ${i + 1}`} ({t.score} pts)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="font-display truncate text-lg font-black text-slate-900 dark:text-white">
                      {team.name.trim() || `Equipo ${selectedGlobalIdx + 1}`}
                    </span>
                  )}
                </div>
              </div>

              {/* TV Duel Counters */}
              <div className="flex shrink-0 items-center gap-2">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-center dark:border-emerald-400/40 dark:bg-emerald-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Aciertos
                  </span>
                  <span className="font-mono-num text-xl font-black text-emerald-950 dark:text-white">
                    {stat.correct}
                  </span>
                </div>
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-center dark:border-rose-400/40 dark:bg-rose-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-rose-700 dark:text-rose-300">
                    Fallos
                  </span>
                  <span className="font-mono-num text-xl font-black text-rose-950 dark:text-white">
                    {stat.wrong}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-center dark:border-white/15 dark:bg-slate-950/70">
                  <span className="block text-[9px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
                    Reloj
                  </span>
                  <span
                    className={`font-mono-num text-xl font-black ${
                      initialSeconds > 0 && stat.timeLeft <= 15
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-sky-300'
                    }`}
                  >
                    {initialSeconds === 0 ? '∞' : `${stat.timeLeft}s`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Rosco Arena */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Active Team's Circular 25-Letter Rosco */}
        <div className="flex flex-col items-center justify-center lg:col-span-7">
          <div className="relative h-[430px] w-[430px] max-w-full sm:h-[540px] sm:w-[540px]">
            <div
              className={`pointer-events-none absolute inset-6 rounded-full border-2 ${
                activeSide === 0 ? 'border-sky-400/30' : 'border-amber-400/35'
              }`}
            />

            {activeRosco.items.map((item, idx) => {
              const angle = (idx / 25) * 2 * Math.PI - Math.PI / 2;
              const radiusPct = 44.5;
              const leftPct = 50 + radiusPct * Math.cos(angle);
              const topPct = 50 + radiusPct * Math.sin(angle);
              const st = rt.statuses[idx];
              const isCurrent = idx === rt.currentIdx && !currentSideFinished;

              let circleStyle =
                activeSide === 0
                  ? 'border-sky-300/80 bg-gradient-to-b from-sky-500 to-blue-700 text-white'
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
                    isCurrent
                      ? 'animate-rosco-active z-20 scale-125 ring-4 ring-amber-300 dark:ring-white'
                      : 'z-10 hover:scale-110'
                  }`}
                  title={`Letra ${item.letter}`}
                >
                  {item.letter}
                </button>
              );
            })}

            {/* Center Hub inside the Rosco */}
            <div className="absolute inset-[17%] flex flex-col items-center justify-center rounded-full border border-slate-200 bg-white/95 p-5 text-center shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#080f28]/90">
              <span
                className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                  activeSide === 0
                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200'
                }`}
              >
                {activeTeam.emoji} {activeTeamDisplay}
              </span>

              {!currentSideFinished ? (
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

                  <p className="mt-3 max-w-[310px] text-sm font-bold leading-snug text-slate-800 dark:text-white sm:text-base">
                    {currentItem.definition}
                  </p>

                  {revealAnswer && (
                    <div className="mt-2 rounded-xl border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-black tracking-wide text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200">
                      {currentItem.answer.toUpperCase()}
                    </div>
                  )}
                </>
              ) : (
                <div className="my-2">
                  <p className="font-display text-xl font-black text-amber-700 dark:text-amber-300">
                    ¡ROSCO TERMINADO!
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300">
                    {sideStats[activeSide].correct} aciertos · {sideStats[activeSide].wrong} fallos
                  </p>
                </div>
              )}

              <div className="mt-3.5 flex items-center gap-2.5">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1 text-center dark:border-emerald-400/40 dark:bg-emerald-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Aciertos
                  </span>
                  <span className="font-mono-num text-xl font-black text-emerald-950 dark:text-white">
                    {sideStats[activeSide].correct}
                  </span>
                </div>
                <div
                  className={`rounded-xl border px-3.5 py-1 text-center ${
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
                <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-1 text-center dark:border-rose-400/35 dark:bg-rose-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-rose-700 dark:text-rose-300">
                    Fallos
                  </span>
                  <span className="font-mono-num text-xl font-black text-rose-950 dark:text-white">
                    {sideStats[activeSide].wrong}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Moderator Desk */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="studio-card gold-border rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  Mesa del Presentador
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeRosco.name} · Quedan {sideStats[activeSide].remaining} letras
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

            {initialSeconds > 0 && (
              <button
                onClick={() => setRunning((v) => !v)}
                disabled={currentSideFinished}
                className={`mb-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black transition disabled:opacity-40 cursor-pointer ${
                  running
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                }`}
              >
                {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                {running ? 'PAUSAR RELOJ (Espacio)' : '¡ARRANCAR RELOJ! (Espacio)'}
              </button>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => handleJudge('correct')}
                disabled={currentSideFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-3 py-5 text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <Check className="h-7 w-7 stroke-[3]" />
                <span className="font-display text-xs font-black uppercase sm:text-sm">
                  Acierto
                </span>
                <span className="text-[11px] font-bold opacity-85">A · +50</span>
              </button>

              <button
                onClick={() => handleJudge('pasapalabra')}
                disabled={currentSideFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-3 py-5 text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <FastForward className="h-7 w-7 stroke-[2.5]" />
                <span className="font-display text-xs font-black uppercase sm:text-sm">
                  Pasapalabra
                </span>
                <span className="text-[11px] font-bold opacity-85">P · Rival</span>
              </button>

              <button
                onClick={() => handleJudge('wrong')}
                disabled={currentSideFinished}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 px-3 py-5 text-white shadow-lg shadow-rose-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
              >
                <X className="h-7 w-7 stroke-[3]" />
                <span className="font-display text-xs font-black uppercase sm:text-sm">
                  Fallo
                </span>
                <span className="text-[11px] font-bold opacity-90">F · Rival</span>
              </button>
            </div>

            {rt.lastFeedback && (
              <div
                className={`mt-4 rounded-2xl border p-3.5 ${
                  rt.lastFeedback.ok
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-400/35 dark:bg-emerald-500/10'
                    : 'border-rose-300 bg-rose-50 dark:border-rose-400/35 dark:bg-rose-500/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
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

            {/* Winner Bonus when both Roscos finish */}
            {bothFinished && duelWinnerSide !== null && !winnerBonusAwarded && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-amber-400 bg-amber-50 p-3.5 dark:bg-amber-400/15">
                <div className="text-xs font-bold text-amber-900 dark:text-amber-100">
                  🏆 Ganador del Duelo:{' '}
                  <strong>
                    {duelTeams[duelWinnerSide].emoji}{' '}
                    {duelTeams[duelWinnerSide].name.trim() || `Equipo ${duelWinnerSide + 1}`}
                  </strong>
                </div>
                <button
                  onClick={() => {
                    onAwardPoints(duelTeams[duelWinnerSide].id, 150);
                    setWinnerBonusAwarded(true);
                    audio.fanfare();
                    confetti({ particleCount: 110, spread: 90, origin: { y: 0.55 } });
                  }}
                  className="rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
                >
                  +150 Bonus
                </button>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
              <button
                onClick={() => resetDuel(initialSeconds, false)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar Duelo
              </button>

              <button
                onClick={() => {
                  onMarkComplete();
                  onGoToGala();
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                Ir al Podio y Gala Final
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 text-xs text-slate-700 shadow-xs dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300">
            <p className="font-bold text-amber-700 dark:text-amber-300">
              📺 Formato Duelo Pasapalabra (2 equipos):
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Cada equipo tiene su propio rosco de 25 palabras distintas (50 en total, sin repetir)
              y su propio reloj. Al decir <strong>Pasapalabra</strong> o <strong>Fallo</strong>, se
              para el tiempo y pasa automáticamente al rosco del rival.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
