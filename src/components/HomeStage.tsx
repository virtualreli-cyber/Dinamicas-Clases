import React from 'react';
import {
  ArrowRight,
  Bomb,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Disc3,
  MonitorPlay,
  Play,
  Shuffle,
  Sparkles,
  Trophy,
  Tv,
  Users,
} from 'lucide-react';
import type { EditionBundle, GameId } from '../types';

interface HomeStageProps {
  edition: EditionBundle;
  completedGames: GameId[];
  teamCount: number;
  onSelectGame: (game: GameId) => void;
  onChangeEdition: () => void;
  onOpenTeams: () => void;
  onOpenTeacherView: () => void;
}

const GAME_ICONS: Record<Exclude<GameId, 'home' | 'gala'>, React.ReactNode> = {
  boom: <Bomb className="h-6 w-6" />,
  ruleta: <Disc3 className="h-6 w-6" />,
  millonario: <Crown className="h-6 w-6" />,
  atrapa: <Coins className="h-6 w-6" />,
  letras: <Shuffle className="h-6 w-6" />,
  rosco: <Sparkles className="h-6 w-6" />,
};

export const HomeStage: React.FC<HomeStageProps> = ({
  edition,
  completedGames,
  teamCount,
  onSelectGame,
  onChangeEdition,
  onOpenTeams,
  onOpenTeacherView,
}) => {
  const nextRecommended =
    edition.gamesMeta.find((g) => !completedGames.includes(g.id))?.id ?? 'gala';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Hero Banner */}
      <section className="studio-card gold-border relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl dark:bg-amber-400/15" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-400/10" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/15 dark:text-amber-300">
                <Tv className="h-3.5 w-3.5" />
                {edition.heroTag}
              </div>
              <button
                onClick={onChangeEdition}
                className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 cursor-pointer"
              >
                Cambiar a {edition.id === 'clase' ? '🥂 Edición Familia' : '🎓 Edición Clase'}
              </button>
            </div>
            <h1 className="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {edition.heroHeading}
              <span className="gold-text">{edition.heroAccent}</span>!
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {edition.heroDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectGame(nextRecommended)}
              className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-6 py-4 text-base font-black text-slate-950 shadow-xl shadow-amber-500/25 transition hover:scale-[1.02] hover:brightness-105 cursor-pointer"
            >
              <Play className="h-5 w-5 fill-slate-950" />
              {completedGames.length === 0
                ? 'Empezar la Gala (Prueba 1)'
                : nextRecommended === 'gala'
                  ? 'Ir al Podio Final'
                  : 'Continuar Escaleta'}
            </button>
            <button
              onClick={onOpenTeams}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4 text-sm font-bold text-slate-800 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 cursor-pointer"
            >
              <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              {teamCount} equipos
            </button>
          </div>
        </div>
      </section>

      {/* Escaleta Header */}
      <div className="mt-8 mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-black uppercase tracking-wide text-slate-900 dark:text-white sm:text-2xl">
            Escaleta del Programa
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Avanza en orden de menor a mayor tensión o elige cualquier concurso directamente.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            {completedGames.filter((id) => id !== 'home' && id !== 'gala').length} / {edition.gamesMeta.length} completadas
          </span>
        </div>
      </div>

      {/* 6 TV Shows Grid (3x2) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {edition.gamesMeta.map((game) => {
          const isDone = completedGames.includes(game.id);
          return (
            <button
              key={game.id}
              onClick={() => onSelectGame(game.id)}
              className="studio-card group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/15 dark:hover:border-amber-400/50 cursor-pointer"
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${game.accent}`}
              />

              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${game.accent} text-slate-950 shadow-md`}
                    >
                      {GAME_ICONS[game.id]}
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-700 dark:text-amber-300">
                        Prueba {game.order} · {game.badge}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {game.duration}
                      </div>
                    </div>
                  </div>

                  {isDone && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/40">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Jugada
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-black text-slate-900 transition group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                  {game.title}
                </h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300/80">
                  {game.tvShow}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {game.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm font-extrabold text-amber-700 dark:border-white/10 dark:text-amber-300">
                <span>Abrir plató</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Row: Gala Final + Vista Profe */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <button
          onClick={() => onSelectGame('gala')}
          className="studio-card gold-border group flex flex-col justify-between gap-4 rounded-3xl p-6 text-left transition-all hover:-translate-y-0.5 sm:flex-row sm:items-center lg:col-span-7 cursor-pointer"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-lg">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                Cierre de Clase
              </span>
              <h3 className="font-display mt-1 text-xl font-black text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                Gala Final, Podio y Desempate Exprés
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Entrega de trofeos con confeti, desempate numérico y cierre «Lo que descubrimos hoy».
              </p>
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-amber-700 dark:text-amber-300">
            Ir a la Gala
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
          </span>
        </button>

        <button
          onClick={onOpenTeacherView}
          className="flex items-center justify-between gap-4 rounded-3xl border border-sky-300 bg-sky-50/90 p-6 text-left transition hover:bg-sky-100/90 dark:border-sky-400/30 dark:bg-sky-500/10 dark:hover:bg-sky-500/20 lg:col-span-5 cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <MonitorPlay className="h-7 w-7 shrink-0 text-sky-700 dark:text-sky-300" />
            <div>
              <p className="text-base font-extrabold text-sky-950 dark:text-sky-100">
                ¿Usas proyector en pantalla extendida?
              </p>
              <p className="mt-0.5 text-xs text-sky-800/80 dark:text-sky-200/80">
                Abre la «Vista Profe» en tu portátil para ver respuestas y controles ocultos.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-300" />
        </button>
      </div>
    </div>
  );
};
