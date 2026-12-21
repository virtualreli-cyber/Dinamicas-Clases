import React from 'react';
import { ArrowRight, GraduationCap, Moon, Sparkles, Sun, Wine } from 'lucide-react';
import type { EditionId } from '../types';

interface EditionSelectorProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectEdition: (edition: EditionId) => void;
}

export const EditionSelector: React.FC<EditionSelectorProps> = ({
  theme,
  onToggleTheme,
  onSelectEdition,
}) => {
  return (
    <div className="studio-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-5xl">
        {/* Top bar with theme toggle */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-rose-600 shadow-lg">
              <Sparkles className="h-6 w-6 text-slate-950" />
            </div>
            <div>
              <span className="font-display text-lg font-black tracking-wide text-slate-900 dark:text-white">
                DINÁMICAS DE NAVIDAD <span className="text-amber-600 dark:text-amber-400">TV</span>
              </span>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Elige la edición para jugar · Contenidos y marcadores 100% independientes
              </p>
            </div>
          </div>

          <button
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10 cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {theme === 'light' ? 'Tema Oscuro' : 'Tema Claro'}
          </button>
        </div>

        {/* Hero Heading */}
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            ¿Con quién juegas <span className="gold-text">hoy</span>?
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            Dos ediciones completamente separadas —sin mezclar preguntas ni puntuaciones— y con
            preguntas, paneles y respuestas aleatorizadas en cada partida.
          </p>
        </div>

        {/* 2 Big Edition Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Edition 1: CLASE (ALUMNOS) */}
          <button
            onClick={() => onSelectEdition('clase')}
            className="studio-card group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-sky-300/80 p-7 text-left transition-all duration-200 hover:-translate-y-1.5 hover:border-sky-500 hover:shadow-2xl hover:shadow-sky-500/15 dark:border-sky-400/35 dark:hover:border-sky-400 sm:p-8 cursor-pointer"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500" />
            <div>
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg">
                  <GraduationCap className="h-8 w-8" />
                </div>
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
                  Para el Aula
                </span>
              </div>

              <h2 className="font-display text-2xl font-black text-slate-900 transition group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-300 sm:text-3xl">
                Edición Clase · Alumnos
              </h2>
              <p className="mt-1 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                ESTUDIO BELÉN TV · Religión Católica (ESO / Bachillerato)
              </p>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Todos los juegos centrados en aprender sobre la Navidad cristiana en clase:
                Evangelios de Mateo y Lucas, mitos vs. Biblia, símbolos del Adviento, belén de San
                Francisco y 2 Roscos bíblico-navideños.
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">💣 ¡Boom! Belén</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🎡 Ruleta Estrella</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">👑 Rey Mago</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">💰 Atrapa Tesoro</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🔤 Letras</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🔵 Rosco (2 eq.)</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5 text-base font-black text-sky-700 dark:border-white/10 dark:text-sky-300">
              <span>Entrar a Edición Clase</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1.5" />
            </div>
          </button>

          {/* Edition 2: FAMILIA & ADULTOS */}
          <button
            onClick={() => onSelectEdition('familia')}
            className="studio-card group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-amber-300/90 p-7 text-left transition-all duration-200 hover:-translate-y-1.5 hover:border-amber-500 hover:shadow-2xl hover:shadow-amber-500/20 dark:border-amber-400/40 dark:hover:border-amber-400 sm:p-8 cursor-pointer"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
            <div>
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg">
                  <Wine className="h-7 w-7" />
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">
                  Para Casa · Adultos
                </span>
              </div>

              <h2 className="font-display text-2xl font-black text-slate-900 transition group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300 sm:text-3xl">
                Edición Familia & Adultos
              </h2>
              <p className="mt-1 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                NOCHEBUENA EN DIRECTO · Cultura, Historia, Cine y Sobremesa
              </p>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Banco 100% nuevo y pensado para adultos en sobremesas navideñas: historia y mitos de
                la Navidad, Lotería de 1812, cine clásico, Velázquez, Händel, gastronomía, costumbres
                del mundo y 2 Roscos adultos.
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">💣 ¡Boom! Mitos</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🎡 Ruleta Sobremesa</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🏆 El Gordo</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">💰 Aguinaldo</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🔤 Letras</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-white/10">🥂 Rosco (2 eq.)</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5 text-base font-black text-amber-700 dark:border-white/10 dark:text-amber-300">
              <span>Entrar a Edición Familia</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1.5" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
