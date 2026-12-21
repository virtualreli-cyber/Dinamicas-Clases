import React, { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  Percent,
  RotateCcw,
  Shuffle,
  Users,
  XCircle,
} from 'lucide-react';
import type { MillonarioQuestion, MillonarioTier, TeacherActionDescriptor, TeacherSyncState, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleMillonarioQuestions } from '../utils/shuffle';
import { LearningPill } from '../components/LearningPill';

interface MillonarioGameProps {
  questions: MillonarioQuestion[];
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

const TIER_META: Record<MillonarioTier, { label: string; pts: number; badge: string; ring: string }> = {
  mirra: {
    label: 'Nivel Mirra',
    pts: 100,
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/40',
    ring: 'border-emerald-300 dark:border-emerald-400/50',
  },
  incienso: {
    label: 'Nivel Incienso',
    pts: 250,
    badge: 'bg-sky-100 text-sky-800 ring-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/40',
    ring: 'border-sky-300 dark:border-sky-400/50',
  },
  oro: {
    label: 'Nivel Oro',
    pts: 500,
    badge: 'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-400/20 dark:text-amber-300 dark:ring-amber-400/50',
    ring: 'border-amber-400 dark:border-amber-400/60',
  },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const MillonarioGame: React.FC<MillonarioGameProps> = ({
  questions: sourceQuestions,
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
  const [shuffledQuestions, setShuffledQuestions] = useState<MillonarioQuestion[]>(() =>
    shuffleMillonarioQuestions(sourceQuestions)
  );
  const [questionIdx, setQuestionIdx] = useState(0);
  const [lockedIdx, setLockedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [showBibleHint, setShowBibleHint] = useState(false);
  const [publicCountdown, setPublicCountdown] = useState<number | null>(null);

  // Lifelines usage (resettable for next team!)
  const [used5050, setUsed5050] = useState(false);
  const [usedBible, setUsedBible] = useState(false);
  const [usedPublic, setUsedPublic] = useState(false);

  const q = shuffledQuestions[questionIdx] ?? shuffledQuestions[0];
  const tier = TIER_META[q.tier];
  const activeTeam = teams[activeTeamIndex] ?? teams[0];

  const loadQuestion = useCallback((idx: number) => {
    setQuestionIdx(idx);
    setLockedIdx(null);
    setRevealed(false);
    setEliminated([]);
    setShowBibleHint(false);
    setPublicCountdown(null);
  }, []);

  const handleReshuffleAll = () => {
    audio.coinMove();
    setShuffledQuestions(shuffleMillonarioQuestions(sourceQuestions));
    loadQuestion(0);
  };

  // Public lifeline countdown
  useEffect(() => {
    if (publicCountdown === null || publicCountdown <= 0) return;
    const t = window.setTimeout(() => {
      audio.tick(publicCountdown <= 5);
      setPublicCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [publicCountdown]);

  const handleConfirm = useCallback(() => {
    if (lockedIdx === null || revealed) return;
    setRevealed(true);
    setPublicCountdown(null);
    if (lockedIdx === q.correctIndex) {
      onAwardPoints(activeTeam.id, q.points);
      audio.correct();
      confetti({
        particleCount: 95,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F5C542', '#38BDF8', '#10B981'],
      });
    } else {
      audio.wrong();
    }
  }, [lockedIdx, revealed, q.correctIndex, q.points, activeTeam.id, onAwardPoints]);

  const handleOptionClick = (idx: number) => {
    if (revealed || eliminated.includes(idx)) return;
    if (lockedIdx === idx) {
      handleConfirm();
    } else {
      setLockedIdx(idx);
      audio.tensionLock();
    }
  };

  const handle5050 = useCallback(() => {
    if (used5050 || revealed) return;
    const wrongs = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
    // Shuffle and pick 2 to remove
    const shuffled = [...wrongs].sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(shuffled);
    if (lockedIdx !== null && shuffled.includes(lockedIdx)) {
      setLockedIdx(null);
    }
    setUsed5050(true);
    audio.pasapalabra();
  }, [used5050, revealed, q.correctIndex, lockedIdx]);

  const handleBible = useCallback(() => {
    if (usedBible || revealed) return;
    setShowBibleHint(true);
    setUsedBible(true);
    audio.click();
  }, [usedBible, revealed]);

  const handlePublic = useCallback(() => {
    if (usedPublic || revealed) return;
    setPublicCountdown(15);
    setUsedPublic(true);
    audio.tensionLock();
  }, [usedPublic, revealed]);

  const handleResetLifelines = () => {
    setUsed5050(false);
    setUsedBible(false);
    setUsedPublic(false);
    audio.click();
  };

  const handleNextQuestion = useCallback(() => {
    audio.click();
    onNextTeam();
    if (questionIdx + 1 < shuffledQuestions.length) {
      loadQuestion(questionIdx + 1);
    } else {
      setShuffledQuestions(shuffleMillonarioQuestions(sourceQuestions));
      loadQuestion(0);
    }
  }, [onNextTeam, loadQuestion, questionIdx, shuffledQuestions.length, sourceQuestions]);

  // Sync to Teacher Screen
  useEffect(() => {
    const actions: TeacherActionDescriptor[] = [
      { id: 'confirm', label: 'Confirmar respuesta marcada', tone: 'emerald' },
      { id: 'bible', label: 'Activar pista', tone: 'sky' },
      { id: 'nextQ', label: 'Siguiente pregunta + Turno', tone: 'amber' },
    ];
    onSyncTeacher({
      gameId: 'millonario',
      gameTitle: `Prueba 3 · ${gameTitle}`,
      roundLabel: `Pregunta ${questionIdx + 1}/${shuffledQuestions.length} · ${tier.label} (${q.points} pts)`,
      activeTeamName: `${activeTeam.emoji} ${activeTeam.name}`,
      prompt: q.question,
      secretAnswer: `${OPTION_LETTERS[q.correctIndex]}: ${q.options[q.correctIndex]}`,
      extraInfo: `Pista bíblica: ${q.bibleHint}`,
      explanation: q.explanation,
      citation: q.citation,
      actions,
    });
  }, [questionIdx, q, tier, activeTeam, onSyncTeacher]);

  useEffect(() => {
    registerCommandHandler((actionId) => {
      if (actionId === 'confirm') handleConfirm();
      if (actionId === 'bible') handleBible();
      if (actionId === 'nextQ') handleNextQuestion();
    });
  }, [registerCommandHandler, handleConfirm, handleBible, handleNextQuestion]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-sky-800 ring-1 ring-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-400/40">
              Prueba 3 · ¿Quién quiere ser millonario?
            </span>
            <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ring-1 ${tier.badge}`}>
              {tier.label} · +{q.points} pts
            </span>
          </div>
          <h1 className="font-display mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            {gameTitle}
          </h1>
        </div>

        {/* Lifelines Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleReshuffleAll}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/15 cursor-pointer"
            title="Barajar preguntas y respuestas A-D"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Barajar
          </button>
          <button
            onClick={handle5050}
            disabled={used5050 || revealed}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition ${
              used5050
                ? 'border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-600'
                : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-100 dark:hover:bg-sky-500/35 cursor-pointer'
            }`}
          >
            <Percent className="h-4 w-4 text-sky-600 dark:text-sky-300" />
            50:50
          </button>

          <button
            onClick={handleBible}
            disabled={usedBible || revealed}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition ${
              usedBible
                ? 'border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-600'
                : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-400/50 dark:bg-amber-400/20 dark:text-amber-100 dark:hover:bg-amber-400/35 cursor-pointer'
            }`}
          >
            <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            Biblia
          </button>

          <button
            onClick={handlePublic}
            disabled={usedPublic || revealed}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition ${
              usedPublic
                ? 'border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-600'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-400/50 dark:bg-emerald-500/20 dark:text-emerald-100 dark:hover:bg-emerald-500/35 cursor-pointer'
            }`}
          >
            <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
            Público (15s)
          </button>

          <button
            onClick={handleResetLifelines}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/15 dark:hover:text-white cursor-pointer"
            title="Recargar los 3 comodines para otro equipo"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Quiz Stage */}
        <div className="flex flex-col gap-5 lg:col-span-9">
          <div className={`studio-card rounded-3xl border-2 p-6 sm:p-8 ${tier.ring}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-white/5 dark:text-slate-300">
                <Crown className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Responde:{' '}
                <strong className="text-amber-700 dark:text-amber-300">
                  {activeTeam.emoji} {activeTeam.name}
                </strong>
              </span>
              <span className="font-mono-num text-sm font-black text-amber-700 dark:text-amber-300">
                PREGUNTA {questionIdx + 1} / {shuffledQuestions.length}
              </span>
            </div>

            {/* Question Box */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 px-6 py-7 text-center shadow-inner dark:border-sky-400/30 dark:bg-[#07102a]">
              <h2 className="font-display text-2xl font-black leading-snug text-slate-900 dark:text-white sm:text-3xl">
                {q.question}
              </h2>
            </div>

            {/* Active Lifeline Banners */}
            {showBibleHint && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-100">
                <BookOpen className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
                <span>
                  <strong className="text-amber-800 dark:text-amber-300">Pista de la Biblia:</strong> {q.bibleHint}
                </span>
              </div>
            )}

            {publicCountdown !== null && (
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 dark:border-emerald-400/40 dark:bg-emerald-500/15">
                <span className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                  🙋‍♂️ ¡Comodín del Público! Que la clase vote a mano alzada por A, B, C o D…
                </span>
                <span className="font-mono-num rounded-xl bg-emerald-400 px-3 py-1 text-lg font-black text-slate-950">
                  {publicCountdown}s
                </span>
              </div>
            )}

            {/* 4 Classic Millionaire Options */}
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {q.options.map((opt, idx) => {
                const isEliminated = eliminated.includes(idx);
                const isLocked = lockedIdx === idx;
                const isCorrect = idx === q.correctIndex;

                let stateClasses =
                  'border-slate-200 bg-slate-50 text-slate-900 hover:border-amber-400 hover:bg-amber-50/70 dark:border-sky-400/35 dark:bg-slate-900/80 dark:text-white dark:hover:border-amber-400/70 dark:hover:bg-slate-800/90 cursor-pointer';
                if (isEliminated) {
                  stateClasses = 'border-slate-200 bg-slate-100 text-slate-400 opacity-40 dark:border-white/5 dark:bg-slate-950/40 dark:text-slate-700 cursor-not-allowed';
                } else if (revealed) {
                  if (isCorrect) {
                    stateClasses =
                      'border-emerald-500 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400 shadow-lg dark:border-emerald-400 dark:bg-emerald-500/25 dark:text-white';
                  } else if (isLocked && !isCorrect) {
                    stateClasses = 'border-rose-500 bg-rose-100 text-rose-950 ring-2 ring-rose-500 dark:bg-rose-500/25 dark:text-rose-100';
                  } else {
                    stateClasses = 'border-slate-200 bg-slate-50 text-slate-400 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-500';
                  }
                } else if (isLocked) {
                  stateClasses =
                    'border-amber-500 bg-amber-100 text-slate-950 ring-2 ring-amber-400 shadow-lg dark:border-amber-400 dark:bg-amber-400/25 dark:text-white cursor-pointer';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionClick(idx)}
                    disabled={isEliminated || revealed}
                    className={`flex items-center gap-3.5 rounded-2xl border-2 px-5 py-4 text-left transition-all ${stateClasses}`}
                  >
                    <span
                      className={`font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-black ${
                        revealed && isCorrect
                          ? 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950'
                          : isLocked
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-amber-300'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="flex-1 text-base font-bold leading-snug sm:text-lg">
                      {isEliminated ? '— eliminada —' : opt}
                    </span>
                    {revealed && isCorrect && (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {revealed && isLocked && !isCorrect && (
                      <XCircle className="h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Dramatic Confirmation Bar */}
            {lockedIdx !== null && !revealed && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400 bg-amber-50 px-5 py-3.5 dark:border-amber-400/50 dark:bg-amber-400/15">
                <p className="font-display text-base font-black text-amber-900 dark:text-amber-200 sm:text-lg">
                  Opción {OPTION_LETTERS[lockedIdx]} marcada… ¿Respuesta definitiva?
                </p>
                <button
                  onClick={handleConfirm}
                  className="rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 px-6 py-2.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-110 cursor-pointer"
                >
                  ¡Sí, respuesta definitiva!
                </button>
              </div>
            )}
          </div>

          {revealed && (
            <LearningPill
              title={
                lockedIdx === q.correctIndex
                  ? `¡Correcto! +${q.points} puntos · ¿Sabías qué…?`
                  : `La correcta era la ${OPTION_LETTERS[q.correctIndex]} · ¿Sabías qué…?`
              }
              explanation={q.explanation}
              citation={q.citation}
            />
          )}

          {/* Bottom Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleNextQuestion}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
            >
              Siguiente pregunta y pasar turno
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => {
                onMarkComplete();
                onGoNextGame();
              }}
              className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25 cursor-pointer"
            >
              Pasar a Prueba 4: Atrapa el Tesoro
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Money/Gift Ladder & Quick Picker */}
        <div className="studio-card flex flex-col justify-between rounded-3xl p-5 lg:col-span-3">
          <div>
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Escalera de los Magos
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Elige cualquier nivel o sigue en orden ascendente:
            </p>

            <div className="mt-4 space-y-4">
              {(['oro', 'incienso', 'mirra'] as MillonarioTier[]).map((t) => {
                const qs = shuffledQuestions
                  .map((item, idx) => ({ item, idx }))
                  .filter((x) => x.item.tier === t);
                return (
                  <div key={t} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-950/50">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-white">
                        {TIER_META[t].label}
                      </span>
                      <span className="font-mono-num text-xs font-black text-amber-700 dark:text-amber-300">
                        +{TIER_META[t].pts}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {qs.map(({ idx }, num) => (
                        <button
                          key={idx}
                          onClick={() => loadQuestion(idx)}
                          className={`h-8 rounded-lg text-xs font-black transition cursor-pointer ${
                            idx === questionIdx
                              ? 'bg-amber-400 text-slate-950 shadow'
                              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-300 dark:ring-0 dark:hover:bg-white/15'
                          }`}
                        >
                          {num + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-200">
            <strong>Consejo de plató:</strong> Haz una ronda de <em>Mirra</em>, otra de{' '}
            <em>Incienso</em> y una última de riesgo en <em>Oro</em>.
          </div>
        </div>
      </div>
    </div>
  );
};
