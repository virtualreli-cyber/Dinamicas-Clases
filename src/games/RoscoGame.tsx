import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  Clock,
  Crown,
  Eye,
  EyeOff,
  FastForward,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { ROSCO_SETS } from '../data/rosco';
import type { TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';

interface RoscoGameProps {
  teams: Team[];
  activeTeamIndex: number;
  onAwardPoints: (teamId: string, points: number) => void;
  onNextTeam: () => void;
  onSelectTeam: (idx: number) => void;
  onMarkComplete: () => void;
  onGoToGala: () => void;
  onSyncTeacher: (state: Omit<TeacherSyncState, 'updatedAt' | 'teams'>) => void;
  registerCommandHandler: (handler: (actionId: string) => void) => void;
}

type LetterStatus = 'pending' | 'correct' | 'wrong' | 'pasapalabra';
type RoscoMode = 'competitivo' | 'duelo' | 'clasico';
type TimerPreset = 'turn25' | 'turn40' | 'global150' | 'infinite';

interface TeamRoscoStats {
  hits: number;
  steals: number;
}

interface RoscoRuntime {
  statuses: LetterStatus[];
  starIndices: number[]; // 3 golden x2 letters!
  currentIdx: number;
  timeLeft: number;
  lastFeedback: { word: string; note: string; ok: boolean; label: string } | null;
}

function pickRandomStarIndices(): number[] {
  const pool = Array.from({ length: 25 }, (_, i) => i);
  const picked: number[] = [];
  for (let k = 0; k < 3; k++) {
    const r = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(r, 1)[0]);
  }
  return picked;
}

function presetSeconds(preset: TimerPreset): number {
  if (preset === 'turn25') return 25;
  if (preset === 'turn40') return 40;
  if (preset === 'global150') return 150;
  return 0;
}

function isTurnTimer(preset: TimerPreset): boolean {
  return preset === 'turn25' || preset === 'turn40';
}

function createInitialRuntime(preset: TimerPreset): RoscoRuntime {
  return {
    statuses: Array(25).fill('pending'),
    starIndices: pickRandomStarIndices(),
    currentIdx: 0,
    timeLeft: presetSeconds(preset),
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

function basePointsForStreak(nextStreak: number, isCompetitive: boolean): number {
  if (!isCompetitive) return 50;
  if (nextStreak <= 1) return 50;
  if (nextStreak === 2) return 75;
  if (nextStreak === 3) return 100;
  return 150;
}

export const RoscoGame: React.FC<RoscoGameProps> = ({
  teams,
  activeTeamIndex,
  onAwardPoints,
  onNextTeam,
  onSelectTeam,
  onMarkComplete,
  onGoToGala,
  onSyncTeacher,
  registerCommandHandler,
}) => {
  const [mode, setMode] = useState<RoscoMode>('competitivo');
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('turn25');
  const [penaltyOnMiss, setPenaltyOnMiss] = useState(true);
  const [activeRoscoIdx, setActiveRoscoIdx] = useState<0 | 1>(0);
  const [runtimes, setRuntimes] = useState<[RoscoRuntime, RoscoRuntime]>([
    createInitialRuntime('turn25'),
    createInitialRuntime('turn25'),
  ]);
  const [running, setRunning] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);

  // Competitive state
  const [streak, setStreak] = useState(0);
  const [reboteActive, setReboteActive] = useState(false);
  const [teamStats, setTeamStats] = useState<Record<string, TeamRoscoStats>>({});
  const [mvpAwarded, setMvpAwarded] = useState(false);

  const roscoSet = ROSCO_SETS[activeRoscoIdx];
  const rt = runtimes[activeRoscoIdx];
  const currentItem = roscoSet.items[rt.currentIdx];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const activeTeamDisplay = activeTeam.name.trim() || `Equipo ${activeTeamIndex + 1}`;
  const isStarLetter = mode !== 'clasico' && rt.starIndices.includes(rt.currentIdx);

  const correctCount = useMemo(
    () => rt.statuses.filter((s) => s === 'correct').length,
    [rt.statuses]
  );
  const wrongCount = useMemo(
    () => rt.statuses.filter((s) => s === 'wrong').length,
    [rt.statuses]
  );
  const remainingCount = 25 - correctCount - wrongCount;
  const isFinished =
    remainingCount === 0 || (!isTurnTimer(timerPreset) && timerPreset !== 'infinite' && rt.timeLeft === 0);

  const nextHitPoints = useMemo(() => {
    const base = basePointsForStreak(streak + 1, mode !== 'clasico');
    return isStarLetter ? base * 2 : base;
  }, [streak, mode, isStarLetter]);

  const resetTurnClockIfNeeded = useCallback(() => {
    if (!isTurnTimer(timerPreset)) return;
    setRuntimes((prev) => {
      const copy: [RoscoRuntime, RoscoRuntime] = [{ ...prev[0] }, { ...prev[1] }];
      copy[activeRoscoIdx].timeLeft = presetSeconds(timerPreset);
      return copy;
    });
  }, [timerPreset, activeRoscoIdx]);

  // Timer tick
  useEffect(() => {
    if (!running || timerPreset === 'infinite' || isFinished || reboteActive) return;
    const interval = window.setInterval(() => {
      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [{ ...prev[0] }, { ...prev[1] }];
        const cur = copy[activeRoscoIdx];
        if (cur.timeLeft <= 1) {
          if (isTurnTimer(timerPreset)) {
            // Turn expired: pass turn to next team and reset turn timer!
            cur.timeLeft = presetSeconds(timerPreset);
            setRunning(false);
            setStreak(0);
            audio.wrong();
            onNextTeam();
            return copy;
          }
          cur.timeLeft = 0;
          setRunning(false);
          audio.boom();
          return copy;
        }
        if (cur.timeLeft <= 8) {
          audio.tick(true);
        }
        cur.timeLeft -= 1;
        return copy;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, timerPreset, isFinished, reboteActive, activeRoscoIdx, onNextTeam]);

  const applyReset = useCallback(
    (newPreset: TimerPreset, resetBoth = false) => {
      setRunning(false);
      setRevealAnswer(false);
      setStreak(0);
      setReboteActive(false);
      setMvpAwarded(false);
      setTimerPreset(newPreset);
      if (resetBoth) {
        setTeamStats({});
        setRuntimes([createInitialRuntime(newPreset), createInitialRuntime(newPreset)]);
      } else {
        setRuntimes((prev) => {
          const copy: [RoscoRuntime, RoscoRuntime] = [prev[0], prev[1]];
          copy[activeRoscoIdx] = createInitialRuntime(newPreset);
          return copy;
        });
      }
    },
    [activeRoscoIdx]
  );

  const recordTeamStat = useCallback((teamId: string, isSteal: boolean) => {
    setTeamStats((prev) => {
      const cur = prev[teamId] ?? { hits: 0, steals: 0 };
      return {
        ...prev,
        [teamId]: {
          hits: cur.hits + 1,
          steals: cur.steals + (isSteal ? 1 : 0),
        },
      };
    });
  }, []);

  const finalizeLetterClose = useCallback(
    (verdict: 'correct' | 'wrong' | 'pasapalabra', feedbackLabel: string) => {
      const curItem = ROSCO_SETS[activeRoscoIdx].items[rt.currentIdx];
      let completedAllCorrect = false;

      setRuntimes((prev) => {
        const copy: [RoscoRuntime, RoscoRuntime] = [
          { ...prev[0], statuses: [...prev[0].statuses] },
          { ...prev[1], statuses: [...prev[1].statuses] },
        ];
        const cur = copy[activeRoscoIdx];
        cur.statuses[cur.currentIdx] = verdict;

        if (verdict === 'correct' || verdict === 'wrong') {
          cur.lastFeedback = {
            word: curItem.answer,
            note: curItem.note,
            ok: verdict === 'correct',
            label: feedbackLabel,
          };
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
      if (completedAllCorrect) {
        audio.fanfare();
        confetti({ particleCount: 160, spread: 120, origin: { y: 0.5 } });
      }
    },
    [activeRoscoIdx, rt.currentIdx]
  );

  const handleJudge = useCallback(
    (verdict: 'correct' | 'pasapalabra' | 'wrong') => {
      if (isFinished || reboteActive) return;

      if (verdict === 'correct') {
        const earned = nextHitPoints;
        setStreak((s) => s + 1);
        onAwardPoints(activeTeam.id, earned);
        recordTeamStat(activeTeam.id, false);
        audio.correct();
        finalizeLetterClose(
          'correct',
          `✓ ${activeTeamDisplay} (+${earned} pts${isStarLetter ? ' · ⭐x2' : ''})`
        );
        return;
      }

      if (verdict === 'pasapalabra') {
        setStreak(0);
        setRunning(false);
        audio.pasapalabra();
        finalizeLetterClose('pasapalabra', '');
        resetTurnClockIfNeeded();
        if (mode === 'duelo') {
          setActiveRoscoIdx((i) => (i === 0 ? 1 : 0));
        }
        onNextTeam();
        return;
      }

      // WRONG verdict
      setStreak(0);
      setRunning(false);
      audio.wrong();

      if (mode === 'competitivo' && penaltyOnMiss) {
        onAwardPoints(activeTeam.id, -25);
      }

      // In Competitive Mode with 2+ teams, open REBOTE / STEAL opportunity!
      if (mode === 'competitivo' && teams.length >= 2) {
        setReboteActive(true);
        return;
      }

      // Otherwise immediately close letter in red and pass turn
      finalizeLetterClose('wrong', '✕ La palabra era');
      resetTurnClockIfNeeded();
      if (mode === 'duelo') {
        setActiveRoscoIdx((i) => (i === 0 ? 1 : 0));
      }
      onNextTeam();
    },
    [
      isFinished,
      reboteActive,
      nextHitPoints,
      activeTeam.id,
      activeTeamDisplay,
      isStarLetter,
      onAwardPoints,
      recordTeamStat,
      finalizeLetterClose,
      resetTurnClockIfNeeded,
      mode,
      onNextTeam,
      penaltyOnMiss,
      teams.length,
    ]
  );

  const handleStealSuccess = (stealingTeamIdx: number) => {
    const thief = teams[stealingTeamIdx];
    if (!thief) return;
    const stealPts = isStarLetter ? 150 : 75;
    const thiefName = thief.name.trim() || `Equipo ${stealingTeamIdx + 1}`;

    setReboteActive(false);
    setStreak(1);
    onAwardPoints(thief.id, stealPts);
    recordTeamStat(thief.id, true);
    onSelectTeam(stealingTeamIdx);
    resetTurnClockIfNeeded();
    audio.correct();
    confetti({
      particleCount: 55,
      spread: 60,
      origin: { y: 0.55 },
      colors: ['#F5C542', '#10B981', '#38BDF8'],
    });
    finalizeLetterClose('correct', `⚡ ¡ROBO de ${thiefName}! (+${stealPts} pts)`);
  };

  const handleCloseReboteNoOne = useCallback(() => {
    setReboteActive(false);
    resetTurnClockIfNeeded();
    finalizeLetterClose('wrong', '✕ Nadie robó — la palabra era');
    onNextTeam();
  }, [resetTurnClockIfNeeded, finalizeLetterClose, onNextTeam]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'a' && !reboteActive) {
        e.preventDefault();
        handleJudge('correct');
      } else if (key === 'p' && !reboteActive) {
        e.preventDefault();
        handleJudge('pasapalabra');
      } else if (key === 'f' && !reboteActive) {
        e.preventDefault();
        handleJudge('wrong');
      } else if (key === 'r') {
        e.preventDefault();
        setRevealAnswer((v) => !v);
      } else if (e.code === 'Space' && !reboteActive) {
        e.preventDefault();
        if (!isFinished) setRunning((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleJudge, isFinished, reboteActive]);

  // Live Rosco Ranking by hits
  const roscoRanking = useMemo(() => {
    return teams
      .map((t, idx) => ({
        team: t,
        display: t.name.trim() || `Equipo ${idx + 1}`,
        hits: teamStats[t.id]?.hits ?? 0,
        steals: teamStats[t.id]?.steals ?? 0,
      }))
      .sort((a, b) => b.hits - a.hits || b.steals - a.steals);
  }, [teams, teamStats]);

  const topRoscoLeader = roscoRanking[0];

  // Teacher Dual-Screen Sync
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = reboteActive
      ? [{ id: 'closeRebote', label: 'Nadie la sabe (Cerrar en rojo)', tone: 'rose' }]
      : [
          { id: 'correct', label: `Acierto (+${nextHitPoints})`, tone: 'emerald' },
          { id: 'pasapalabra', label: 'Pasapalabra', tone: 'amber' },
          { id: 'wrong', label: mode === 'competitivo' ? 'Fallo (Abrir Rebote)' : 'Fallo', tone: 'rose' },
          { id: 'toggleTimer', label: running ? 'Pausar reloj' : 'Iniciar reloj', tone: 'sky' },
        ];
    onSyncTeacher({
      gameId: 'rosco',
      gameTitle: `Prueba 6 · El Rosco (${roscoSet.name})`,
      roundLabel: `Letra ${currentItem.letter} (${currentItem.mode === 'empieza' ? 'Empieza por' : 'Contiene la'})${isStarLetter ? ' · ⭐ ESTRELLA x2' : ''} · Aciertos: ${correctCount}/25`,
      activeTeamName: `${activeTeam.emoji} ${activeTeamDisplay}`,
      prompt: currentItem.definition,
      secretAnswer: currentItem.answer.toUpperCase(),
      extraInfo: `${reboteActive ? '⚡ REBOTE ABIERTO PARA ROBO · ' : ''}Nota: ${currentItem.note}`,
      explanation: currentItem.note,
      actions,
    });
  }, [
    roscoSet.name,
    currentItem,
    isStarLetter,
    correctCount,
    activeTeam.emoji,
    activeTeamDisplay,
    running,
    reboteActive,
    nextHitPoints,
    mode,
    onSyncTeacher,
  ]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'correct') handleJudge('correct');
      if (actionId === 'pasapalabra') handleJudge('pasapalabra');
      if (actionId === 'wrong') handleJudge('wrong');
      if (actionId === 'closeRebote') handleCloseReboteNoOne();
      if (actionId === 'toggleTimer') setRunning((v) => !v);
    });
  }, [registerCommandHandler, handleJudge, handleCloseReboteNoOne]);

  const jumpToLetter = (idx: number) => {
    if (reboteActive) return;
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
              Atajos: A (Acierto) · P (Pasapalabra) · F (Fallo) · Espacio (Reloj) · R (Ver palabra)
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            El Rosco de Navidad
          </h1>
        </div>

        {/* Mode, Rosco & Timer Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-extrabold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            <button
              onClick={() => {
                setMode('competitivo');
                setReboteActive(false);
                setRunning(false);
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                mode === 'competitivo'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
              title="Rachas multiplicadoras (hasta x3), 3 Letras Estrella x2 y Rebote/Robo cuando alguien falla"
            >
              <Flame className="h-3.5 w-3.5" />
              Asalto Competitivo
            </button>
            <button
              onClick={() => {
                setMode('duelo');
                setReboteActive(false);
                setRunning(false);
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                mode === 'duelo'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Duelo (2 Roscos)
            </button>
            <button
              onClick={() => {
                setMode('clasico');
                setReboteActive(false);
                setStreak(0);
                setRunning(false);
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                mode === 'clasico'
                  ? 'bg-sky-500 text-white dark:text-slate-950'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Clásico
            </button>
          </div>

          {/* Rosco 1 vs Rosco 2 */}
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-extrabold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            {ROSCO_SETS.map((set, idx) => (
              <button
                key={set.id}
                onClick={() => {
                  setActiveRoscoIdx(idx as 0 | 1);
                  setReboteActive(false);
                  setRunning(false);
                  setRevealAnswer(false);
                }}
                className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                  activeRoscoIdx === idx
                    ? idx === 0
                      ? 'bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {idx === 0 ? 'Rosco 1' : 'Rosco 2'} ({runtimes[idx].statuses.filter((s) => s === 'correct').length}/25)
              </button>
            ))}
          </div>

          {/* Timer presets */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold shadow-xs dark:border-white/10 dark:bg-slate-900/80">
            <Clock className="ml-1.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            {(
              [
                { id: 'turn25', label: '25s/t' },
                { id: 'turn40', label: '40s/t' },
                { id: 'global150', label: '150s' },
                { id: 'infinite', label: '∞' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => applyReset(opt.id, false)}
                className={`rounded-lg px-2 py-1 transition cursor-pointer ${
                  timerPreset === opt.id
                    ? 'bg-slate-900 text-white dark:bg-white/20 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Rosco Arena */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Circular A-Z Wheel */}
        <div className="flex flex-col items-center justify-center lg:col-span-7">
          <div className="relative h-[430px] w-[430px] max-w-full sm:h-[545px] sm:w-[545px]">
            <div
              className={`pointer-events-none absolute inset-6 rounded-full border-2 ${
                activeRoscoIdx === 0 ? 'border-sky-400/25' : 'border-amber-400/30'
              }`}
            />

            {/* 25 Letters in Circle */}
            {roscoSet.items.map((item, idx) => {
              const angle = (idx / 25) * 2 * Math.PI - Math.PI / 2;
              const radiusPct = 44.5;
              const leftPct = 50 + radiusPct * Math.cos(angle);
              const topPct = 50 + radiusPct * Math.sin(angle);
              const st = rt.statuses[idx];
              const isCurrent = idx === rt.currentIdx && !isFinished;
              const hasStar = mode !== 'clasico' && rt.starIndices.includes(idx);

              let circleStyle =
                activeRoscoIdx === 0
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
                  title={`${item.letter}${hasStar ? ' (⭐ Letra Estrella x2)' : ''}`}
                >
                  {item.letter}
                  {hasStar && st !== 'correct' && st !== 'wrong' && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 text-[9px] text-slate-950 shadow ring-1 ring-amber-600">
                      ★
                    </span>
                  )}
                </button>
              );
            })}

            {/* Center Hub inside the Rosco */}
            <div className="absolute inset-[16.5%] flex flex-col items-center justify-center rounded-full border border-slate-200 bg-white/95 p-5 text-center shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-[#080f28]/90">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:bg-white/10 dark:text-amber-300">
                  {activeTeam.emoji} {activeTeamDisplay}
                </span>
                {mode !== 'clasico' && streak >= 1 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-black text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                    <Flame className="h-3 w-3" />
                    Racha {streak}
                  </span>
                )}
              </div>

              {!isFinished ? (
                <>
                  {isStarLetter && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow">
                      <Star className="h-3 w-3 fill-slate-950" />
                      Letra Estrella · ¡Vale x2!
                    </span>
                  )}

                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-display flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-500 text-2xl font-black text-slate-950 shadow-lg">
                      {currentItem.letter}
                    </span>
                    <span className="text-left text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      {currentItem.mode === 'empieza' ? 'Empieza por' : 'Contiene la'}
                      <strong className="block text-base text-slate-900 dark:text-white">
                        letra {currentItem.letter}
                      </strong>
                    </span>
                  </div>

                  <p className="mt-2.5 max-w-[310px] text-sm font-bold leading-snug text-slate-800 dark:text-white sm:text-base">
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
                  <p className="font-display text-2xl font-black text-amber-700 dark:text-amber-300">
                    ¡ROSCO COMPLETADO!
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300">
                    {correctCount} aciertos · {wrongCount} fallos
                  </p>
                </div>
              )}

              {/* Score + Clock Badges */}
              <div className="mt-3.5 flex items-center gap-2.5">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-center dark:border-emerald-400/40 dark:bg-emerald-500/15">
                  <span className="block text-[9px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Aciertos
                  </span>
                  <span className="font-mono-num text-lg font-black text-emerald-950 dark:text-white">
                    {correctCount}
                  </span>
                </div>

                <div
                  className={`rounded-xl border px-3 py-1 text-center ${
                    timerPreset !== 'infinite' && rt.timeLeft <= 8
                      ? 'border-rose-400 bg-rose-100 dark:bg-rose-500/20'
                      : 'border-sky-300 bg-sky-50 dark:border-sky-400/40 dark:bg-sky-500/15'
                  }`}
                >
                  <span className="block text-[9px] font-extrabold uppercase text-sky-700 dark:text-sky-300">
                    {isTurnTimer(timerPreset) ? 'Turno' : 'Tiempo'}
                  </span>
                  <span className="font-mono-num text-lg font-black text-slate-900 dark:text-white">
                    {timerPreset === 'infinite' ? '∞' : `${rt.timeLeft}s`}
                  </span>
                </div>

                <div className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-center dark:border-amber-400/35 dark:bg-amber-400/15">
                  <span className="block text-[9px] font-extrabold uppercase text-amber-800 dark:text-amber-300">
                    En juego
                  </span>
                  <span className="font-mono-num text-lg font-black text-amber-900 dark:text-amber-200">
                    +{nextHitPoints}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Moderator Desk + Rebote Panel + Live Rosco Ranking */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* REBOTE / STEAL OVERLAY CARD */}
          {reboteActive ? (
            <div className="studio-card rounded-3xl border-2 border-amber-400 bg-amber-50/95 p-5 shadow-2xl dark:bg-slate-900/95 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
                  <Zap className="h-6 w-6" />
                </span>
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
                    ¡REBOTE ABIERTO! · Letra {currentItem.letter}
                  </span>
                  <h2 className="font-display text-lg font-black text-slate-900 dark:text-white">
                    ¿Qué equipo roba la palabra por +{isStarLetter ? 150 : 75} pts?
                  </h2>
                </div>
              </div>

              <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                ¡Que levante la mano otro equipo! Si acierta, suma +{isStarLetter ? 150 : 75} pts y
                se queda el turno del Rosco.
              </p>

              <div className="mt-4 grid max-h-[220px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                {teams.map((t, idx) => {
                  if (idx === activeTeamIndex) return null;
                  const label = t.name.trim() || `Equipo ${idx + 1}`;
                  return (
                    <button
                      key={t.id}
                      onClick={() => handleStealSuccess(idx)}
                      className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400 bg-emerald-50 px-3 py-2.5 text-left text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-500 hover:text-white dark:bg-emerald-500/15 dark:text-emerald-100 dark:hover:bg-emerald-500 dark:hover:text-slate-950 cursor-pointer"
                    >
                      <span className="truncate">
                        {t.emoji} {label}
                      </span>
                      <span className="shrink-0 font-mono-num text-[11px] font-black">
                        +{isStarLetter ? 150 : 75}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleCloseReboteNoOne}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:bg-rose-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
                Nadie la sabe (Cerrar letra en rojo y revelar)
              </button>
            </div>
          ) : (
            <div className="studio-card gold-border rounded-3xl p-5 sm:p-6">
              <div className="mb-3.5 flex items-center justify-between gap-2">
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

              {/* Competitive rules strip */}
              {mode === 'competitivo' && (
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/70 bg-amber-50 px-3.5 py-2 text-[11px] font-bold text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
                  <span>
                    🔥 Racha: 50 → 75 → 100 → 150 · ⭐ Estrella x2 · ⚡ Rebote +75
                  </span>
                  <label className="flex cursor-pointer items-center gap-1.5 font-extrabold">
                    <input
                      type="checkbox"
                      checked={penaltyOnMiss}
                      onChange={(e) => setPenaltyOnMiss(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-rose-500"
                    />
                    Fallo -25
                  </label>
                </div>
              )}

              {/* Play/Pause Clock */}
              {timerPreset !== 'infinite' && (
                <button
                  onClick={() => setRunning((v) => !v)}
                  disabled={isFinished}
                  className={`mb-3.5 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black transition disabled:opacity-40 cursor-pointer ${
                    running
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  }`}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running
                    ? 'PAUSAR TIEMPO (Espacio)'
                    : isTurnTimer(timerPreset)
                      ? `ARRANCAR TURNO ${rt.timeLeft}s (Espacio)`
                      : 'ARRANCAR RELOJ (Espacio)'}
                </button>
              )}

              {/* Big 3 Verdict Buttons */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  onClick={() => handleJudge('correct')}
                  disabled={isFinished}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-3 py-4 text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
                >
                  <Check className="h-6 w-6 stroke-[3]" />
                  <span className="font-display text-xs font-black uppercase sm:text-sm">
                    Acierto
                  </span>
                  <span className="text-[11px] font-bold opacity-85">
                    A · +{nextHitPoints}
                  </span>
                </button>

                <button
                  onClick={() => handleJudge('pasapalabra')}
                  disabled={isFinished}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-3 py-4 text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
                >
                  <FastForward className="h-6 w-6 stroke-[2.5]" />
                  <span className="font-display text-xs font-black uppercase sm:text-sm">
                    Pasapalabra
                  </span>
                  <span className="text-[11px] font-bold opacity-85">P · Turno</span>
                </button>

                <button
                  onClick={() => handleJudge('wrong')}
                  disabled={isFinished}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 px-3 py-4 text-white shadow-lg shadow-rose-500/20 transition hover:brightness-110 disabled:opacity-35 cursor-pointer"
                >
                  <X className="h-6 w-6 stroke-[3]" />
                  <span className="font-display text-xs font-black uppercase sm:text-sm">
                    Fallo
                  </span>
                  <span className="text-[11px] font-bold opacity-90">
                    {mode === 'competitivo' ? 'F · ¡Rebote!' : 'F · Turno'}
                  </span>
                </button>
              </div>

              {/* Last word feedback */}
              {rt.lastFeedback && (
                <div
                  className={`mt-3.5 rounded-2xl border p-3 ${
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
                      {rt.lastFeedback.label}
                    </span>
                    <span className="font-display text-sm font-black text-slate-900 dark:text-white">
                      {rt.lastFeedback.word.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {rt.lastFeedback.note}
                  </p>
                </div>
              )}

              {/* Utility row */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3.5 dark:border-white/10">
                <button
                  onClick={() => applyReset(timerPreset, false)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reiniciar Rosco
                </button>

                <button
                  onClick={() => {
                    onMarkComplete();
                    onGoToGala();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 cursor-pointer"
                >
                  <Trophy className="h-4 w-4" />
                  Podio y Gala Final
                </button>
              </div>
            </div>
          )}

          {/* Live Competitive Rosco Ranking */}
          <div className="studio-card rounded-3xl p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <Crown className="h-4 w-4" />
                Ranking en este Rosco
              </span>
              {topRoscoLeader && topRoscoLeader.hits > 0 && !mvpAwarded && (
                <button
                  onClick={() => {
                    onAwardPoints(topRoscoLeader.team.id, 150);
                    setMvpAwarded(true);
                    audio.fanfare();
                    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
                  }}
                  className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-black text-slate-950 transition hover:bg-amber-300 cursor-pointer"
                  title="Premiar con +150 pts al equipo con más aciertos en el Rosco"
                >
                  +150 MVP a {topRoscoLeader.team.emoji}
                </button>
              )}
              {mvpAwarded && (
                <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                  ✓ Bonus MVP otorgado
                </span>
              )}
            </div>

            <div className="grid max-h-[160px] grid-cols-2 gap-2 overflow-y-auto pr-1">
              {roscoRanking.map((row, idx) => (
                <div
                  key={row.team.id}
                  className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs ${
                    idx === 0 && row.hits > 0
                      ? 'border-amber-400 bg-amber-50 dark:bg-amber-400/15'
                      : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-950/60'
                  }`}
                >
                  <span className="truncate font-bold text-slate-800 dark:text-slate-100">
                    {row.team.emoji} {row.display}
                  </span>
                  <span className="ml-1.5 shrink-0 font-mono-num font-black text-emerald-700 dark:text-emerald-300">
                    {row.hits}
                    {row.steals > 0 && (
                      <span className="ml-1 text-[10px] text-amber-600 dark:text-amber-300">
                        (⚡{row.steals})
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
