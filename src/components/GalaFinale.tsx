import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  Eye,
  Home,
  PartyPopper,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { EditionBundle, Team } from '../types';
import { audio } from '../utils/audio';
import { shuffleArray } from '../utils/shuffle';

interface GalaFinaleProps {
  edition: EditionBundle;
  teams: Team[];
  onAwardPoints: (teamId: string, points: number) => void;
  onBackHome: () => void;
}

export const GalaFinale: React.FC<GalaFinaleProps> = ({
  edition,
  teams,
  onAwardPoints,
  onBackHome,
}) => {
  const [shuffledTb] = useState(() => shuffleArray(edition.tiebreakers));
  const [showTiebreaker, setShowTiebreaker] = useState(false);
  const [tbIdx, setTbIdx] = useState(0);
  const [tbRevealed, setTbRevealed] = useState(false);

  const sortedTeams = useMemo(
    () => [...teams].sort((a, b) => b.score - a.score),
    [teams]
  );

  const hasTopTie =
    sortedTeams.length >= 2 &&
    sortedTeams[0].score === sortedTeams[1].score &&
    sortedTeams[0].score > 0;

  const launchCelebration = () => {
    audio.fanfare();
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.55 },
      colors: ['#F5C542', '#FDE68A', '#38BDF8', '#10B981', '#F43F5E'],
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 65,
        origin: { x: 0.1, y: 0.65 },
        colors: ['#F5C542', '#FFFFFF', '#38BDF8'],
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 65,
        origin: { x: 0.9, y: 0.65 },
        colors: ['#F5C542', '#FFFFFF', '#F43F5E'],
      });
    }, 350);
  };

  useEffect(() => {
    launchCelebration();
  }, []);

  const currentTb = shuffledTb[tbIdx] ?? shuffledTb[0];
  const podiumOrder = [sortedTeams[1], sortedTeams[0], sortedTeams[2]].filter(Boolean);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
      {/* Celebration Banner */}
      <section className="studio-card gold-border relative overflow-hidden rounded-3xl p-6 text-center sm:p-10">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300">
            <Trophy className="h-4 w-4" />
            Gran Gala de Clausura · {edition.title}
          </span>

          <h1 className="font-display mt-3 text-3xl font-black text-slate-900 dark:text-white sm:text-5xl">
            {hasTopTie ? (
              <>
                ¡Empate en cabeza! <span className="gold-text">¡A Desempate!</span>
              </>
            ) : (
              <>
                ¡Campeones: <span className="gold-text">{sortedTeams[0]?.emoji} {sortedTeams[0]?.name}</span>!
              </>
            )}
          </h1>

          {/* Podium Top 3 */}
          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 items-end gap-4 sm:grid-cols-3">
            {podiumOrder.map((team) => {
              const rank = sortedTeams.findIndex((t) => t.id === team.id) + 1;
              const isFirst = rank === 1;
              const isSecond = rank === 2;
              return (
                <div
                  key={team.id}
                  className={`flex flex-col items-center rounded-3xl border p-5 transition-all ${
                    isFirst
                      ? 'order-1 border-amber-400 bg-gradient-to-b from-amber-100 via-amber-50 to-white shadow-xl shadow-amber-500/15 dark:border-amber-300 dark:from-amber-400/25 dark:via-amber-500/15 dark:to-slate-900/90 sm:order-2 sm:py-8'
                      : isSecond
                        ? 'order-2 border-slate-300 bg-slate-50 dark:border-slate-300/40 dark:bg-slate-900/80 sm:order-1 sm:py-6'
                        : 'order-3 border-orange-300 bg-orange-50/70 dark:border-orange-400/35 dark:bg-slate-900/75 sm:order-3 sm:py-5'
                  }`}
                >
                  <span className="text-4xl">{isFirst ? '🏆' : isSecond ? '🥈' : '🥉'}</span>
                  <span className="mt-2 text-3xl">{team.emoji}</span>
                  <h2 className="font-display mt-2 text-lg font-black text-slate-900 dark:text-white sm:text-xl">
                    {team.name.trim() || `Equipo ${rank}`}
                  </h2>
                  <p
                    className={`font-mono-num mt-1 text-3xl font-black ${
                      isFirst
                        ? 'text-amber-700 dark:text-amber-200'
                        : 'text-slate-800 dark:text-sky-300'
                    }`}
                  >
                    {team.score} <span className="text-sm font-bold text-slate-500 dark:text-slate-400">pts</span>
                  </p>
                  <span className="mt-2 rounded-full bg-slate-200/80 px-3 py-0.5 text-[11px] font-extrabold uppercase text-slate-700 dark:bg-white/10 dark:text-slate-300">
                    {rank}.º puesto
                  </span>
                </div>
              );
            })}
          </div>

          {/* Remaining Teams */}
          {sortedTeams.length > 3 && (
            <div className="mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-3">
              {sortedTeams.slice(3).map((team, idx) => (
                <div
                  key={team.id}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-white/10 dark:bg-slate-950/60"
                >
                  <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">{idx + 4}.º</span>
                  <span className="text-lg">{team.emoji}</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{team.name}</span>
                  <span className="font-mono-num text-sm font-black text-amber-700 dark:text-amber-300">
                    {team.score} pts
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={launchCelebration}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-500 px-6 py-3.5 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 cursor-pointer"
            >
              <PartyPopper className="h-4 w-4" />
              ¡Lanzar confeti y aplausos!
            </button>

            <button
              onClick={() => {
                setShowTiebreaker((v) => !v);
                setTbRevealed(false);
              }}
              className="flex items-center gap-2 rounded-2xl border border-sky-300 bg-sky-50 px-5 py-3.5 text-sm font-extrabold text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25 cursor-pointer"
            >
              <Zap className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              {showTiebreaker ? 'Ocultar Desempate' : 'Pregunta Exprés de Desempate'}
            </button>

            <button
              onClick={onBackHome}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              Volver a Escaleta
            </button>
          </div>
        </div>
      </section>

      {/* Express Tiebreaker Panel */}
      {showTiebreaker && (
        <section className="studio-card mt-6 rounded-3xl border-2 border-sky-400/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-600 dark:text-amber-300" />
              <h2 className="font-display text-xl font-black text-slate-900 dark:text-white">
                Desempate Exprés · Gana quien más se acerque
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              {shuffledTb.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => {
                    setTbIdx(i);
                    setTbRevealed(false);
                  }}
                  className={`h-8 w-8 rounded-lg text-xs font-black cursor-pointer ${
                    i === tbIdx
                      ? 'bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="font-display mt-4 text-xl font-black text-sky-900 dark:text-sky-100 sm:text-2xl">
            {currentTb.question}
          </p>

          {!tbRevealed ? (
            <button
              onClick={() => {
                setTbRevealed(true);
                audio.correct();
              }}
              className="mt-4 flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              Revelar cifra exacta
            </button>
          ) : (
            <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-400/40 dark:bg-emerald-500/15">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono-num text-4xl font-black text-emerald-700 dark:text-emerald-300">
                  {currentTb.answerNumber}
                </span>
                <span className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-200">
                  {currentTb.unit}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-100">{currentTb.explanation}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-emerald-200 pt-3 dark:border-white/10">
                <span className="text-xs font-extrabold uppercase text-amber-800 dark:text-amber-300">
                  Otorgar +100 pts de desempate a:
                </span>
                {teams.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onAwardPoints(t.id, 100);
                      launchCelebration();
                    }}
                    className="rounded-xl border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-400 hover:text-slate-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-100 cursor-pointer"
                  >
                    {t.emoji} {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Pedagogical Wrap-up */}
      <section className="mt-7">
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <h2 className="font-display text-xl font-black text-slate-900 dark:text-white">
            {edition.galaTakeawaysTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {edition.galaTakeaways.map((item, idx) => (
            <div key={idx} className="studio-card rounded-2xl p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
                  {idx % 2 === 0 ? <Sparkles className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                </span>
                <h3 className="font-display text-base font-black text-amber-800 dark:text-amber-200">{item.title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
