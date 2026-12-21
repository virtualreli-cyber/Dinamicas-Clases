import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, MonitorPlay, Moon, Radio, Sparkles, Sun, Trophy } from 'lucide-react';
import type { TeacherActionDescriptor, TeacherSyncState } from '../types';
import { createStudioChannel, loadLastTeacherState } from '../utils/broadcast';

interface TeacherCompanionViewProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const TONE_CLASSES: Record<TeacherActionDescriptor['tone'], string> = {
  emerald: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
  amber: 'bg-amber-400 text-slate-950 hover:bg-amber-300',
  rose: 'bg-rose-500 text-white hover:bg-rose-400',
  sky: 'bg-sky-500 text-slate-950 hover:bg-sky-400',
  slate: 'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-white/10 dark:text-white dark:hover:bg-white/20',
};

export const TeacherCompanionView: React.FC<TeacherCompanionViewProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [state, setState] = useState<TeacherSyncState | null>(() => loadLastTeacherState());
  const channelRef = useRef<ReturnType<typeof createStudioChannel> | null>(null);

  useEffect(() => {
    const ch = createStudioChannel((msg) => {
      if (msg.type === 'TEACHER_STATE') {
        setState(msg.state);
      }
    });
    channelRef.current = ch;
    ch.post({ type: 'TEACHER_PING' });
    return () => ch.close();
  }, []);

  const sendCommand = (actionId: string) => {
    channelRef.current?.post({ type: 'TEACHER_COMMAND', actionId });
  };

  return (
    <div className="studio-bg min-h-screen p-4 text-slate-900 dark:text-slate-100 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-300 bg-white/95 px-5 py-4 shadow-sm dark:border-sky-400/35 dark:bg-sky-950/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white dark:bg-sky-400 dark:text-slate-950">
              <MonitorPlay className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-black text-slate-900 dark:text-white">
                CHULETA DEL PROFE · ESTUDIO BELÉN TV
              </h1>
              <p className="text-xs text-slate-600 dark:text-sky-200/80">
                Ventana sincronizada en directo con el proyector (solo visible en tu pantalla)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              {theme === 'light' ? 'Oscuro' : 'Claro'}
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-400/40">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Conectado
            </span>
          </div>
        </div>

        {!state ? (
          <div className="studio-card rounded-3xl p-8 text-center">
            <p className="text-base font-bold text-slate-600 dark:text-slate-300">
              Abre cualquier prueba en la ventana del proyector para ver aquí las respuestas, pistas
              y controles remotos en tiempo real.
            </p>
          </div>
        ) : (
          <>
            {/* Current Game & Secret Answer */}
            <div className="studio-card gold-border rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider">
                <span className="text-amber-700 dark:text-amber-300">{state.gameTitle}</span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                  Turno: {state.activeTeamName}
                </span>
              </div>

              <p className="mt-1 text-sm font-bold text-sky-700 dark:text-sky-300">{state.roundLabel}</p>

              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/70">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  En pantalla ahora:
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{state.prompt}</p>
              </div>

              {/* HUGE Secret Answer Box */}
              <div className="mt-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 dark:border-emerald-400/60 dark:bg-emerald-500/15">
                <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Respuesta / Solución Privada
                </span>
                <p className="font-display mt-1.5 text-2xl font-black text-emerald-950 dark:text-white sm:text-3xl">
                  {state.secretAnswer}
                </p>
                {state.extraInfo && (
                  <p className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-100/90">
                    {state.extraInfo}
                  </p>
                )}
              </div>

              {/* Pedagogical Explanation */}
              {state.explanation && (
                <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-400/30 dark:bg-amber-400/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Explicación breve para comentar en clase
                    </span>
                    {state.citation && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-200">
                        <BookOpen className="h-3.5 w-3.5" />
                        {state.citation}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-100">
                    {state.explanation}
                  </p>
                </div>
              )}

              {/* Remote Actions */}
              {state.actions && state.actions.length > 0 && (
                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-white/10">
                  <span className="mb-2.5 block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Mando a distancia (controla el proyector):
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {state.actions.map((act) => (
                      <button
                        key={act.id}
                        onClick={() => sendCommand(act.id)}
                        className={`rounded-xl px-4 py-3 text-sm font-black shadow transition cursor-pointer ${TONE_CLASSES[act.tone]}`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Scoreboard Mirror */}
            <div className="studio-card rounded-3xl p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <Trophy className="h-4 w-4" />
                Marcador en directo
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {state.teams.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-950/60"
                  >
                    <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {t.emoji} {t.name}
                    </span>
                    <span className="font-mono-num text-lg font-black text-amber-700 dark:text-amber-300">
                      {t.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
