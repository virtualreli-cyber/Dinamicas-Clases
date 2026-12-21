import React from 'react';
import {
  CheckCircle2,
  Home,
  MonitorPlay,
  Moon,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameId } from '../types';
import { GAMES_META } from '../data/gamesMeta';

interface StudioHeaderProps {
  currentGame: GameId;
  completedGames: GameId[];
  muted: boolean;
  theme: 'light' | 'dark';
  onSelectGame: (game: GameId) => void;
  onToggleMute: () => void;
  onToggleTheme: () => void;
  onOpenTeams: () => void;
  onOpenTeacherView: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  currentGame,
  completedGames,
  muted,
  theme,
  onSelectGame,
  onToggleMute,
  onToggleTheme,
  onOpenTeams,
  onOpenTeacherView,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[#070b1e]/90">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5">
        {/* Brand Logo */}
        <button
          onClick={() => onSelectGame('home')}
          className="group flex shrink-0 items-center gap-2.5 rounded-xl px-2 py-1 text-left transition hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          title="Volver a la escaleta principal"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 shadow-lg shadow-amber-500/20">
            <Sparkles className="h-5 w-5 text-slate-950" />
          </div>
          <div className="leading-tight whitespace-nowrap">
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-black tracking-wide text-slate-900 dark:text-white sm:text-lg">
                ESTUDIO BELÉN <span className="text-amber-600 dark:text-amber-400">TV</span>
              </span>
              <span className="hidden items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700 ring-1 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:ring-rose-500/40 2xl:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500 dark:bg-rose-400" />
                En directo
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
              Gran Especial de Navidad · Clase de Religión
            </p>
          </div>
        </button>

        {/* Escaleta quick navigation */}
        <nav className="hidden shrink-0 items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100/90 p-1 dark:border-white/10 dark:bg-slate-900/70 xl:flex">
          <button
            onClick={() => onSelectGame('home')}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              currentGame === 'home'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                : 'text-slate-600 hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            Escaleta
          </button>
          {GAMES_META.map((g) => {
            const active = currentGame === g.id;
            const done = completedGames.includes(g.id);
            return (
              <button
                key={g.id}
                onClick={() => onSelectGame(g.id)}
                className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/25'
                    : 'text-slate-700 hover:bg-white/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <span className="opacity-70">{g.order}.</span>
                <span>
                  {g.id === 'millonario'
                    ? 'Rey Mago'
                    : g.id === 'rosco'
                      ? 'Pasapalabra'
                      : g.id === 'atrapa'
                        ? 'Atrapa'
                        : g.id === 'ruleta'
                          ? 'Ruleta'
                          : g.id === 'letras'
                            ? 'Letras'
                            : '¡Boom!'}
                </span>
                {done && (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${active ? 'text-slate-900' : 'text-emerald-600 dark:text-emerald-400'}`}
                  />
                )}
              </button>
            );
          })}
          <button
            onClick={() => onSelectGame('gala')}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              currentGame === 'gala'
                ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 shadow'
                : 'text-amber-700 hover:bg-amber-100 dark:text-amber-300/80 dark:hover:bg-amber-400/10 dark:hover:text-amber-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Podio
          </button>
        </nav>

        {/* Right utility buttons */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={onOpenTeacherView}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-300 bg-sky-50 px-2.5 py-2 text-xs font-bold text-sky-800 transition hover:bg-sky-100 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25 cursor-pointer"
            title="Abre una ventana sincronizada solo para el profesor con respuestas y controles"
          >
            <MonitorPlay className="h-4 w-4" />
            <span className="hidden sm:inline">Vista Profe</span>
          </button>

          <button
            onClick={onOpenTeams}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            title="Gestionar equipos y puntuaciones"
          >
            <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span className="hidden sm:inline">Equipos</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={onToggleTheme}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-300/80 bg-amber-50 px-2.5 py-2 text-xs font-extrabold text-amber-800 transition hover:bg-amber-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10 cursor-pointer"
            title={theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
            aria-label={theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4" />
                <span className="hidden md:inline">Oscuro</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4" />
                <span className="hidden md:inline">Claro</span>
              </>
            )}
          </button>

          <button
            onClick={onToggleMute}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
              muted
                ? 'border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25'
                : 'border-slate-200 bg-slate-50 text-amber-600 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10'
            }`}
            title={muted ? 'Activar sonido (M)' : 'Silenciar sonido (M)'}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
