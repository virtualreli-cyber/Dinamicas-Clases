import React from 'react';
import { Plus, RotateCcw, Trash2, Users, X } from 'lucide-react';
import type { Team } from '../types';
import { TEAM_PRESETS } from '../data/gamesMeta';

interface TeamManagerModalProps {
  open: boolean;
  teams: Team[];
  onClose: () => void;
  onUpdateTeams: (teams: Team[]) => void;
  onResetScores: () => void;
  onResetAll: () => void;
}

const EMOJI_OPTIONS = ['⭐', '🐑', '👑', '🕊️', '🔔', '🎄', '🕯️', '🎺', '🐪', '🎁'];
const COLOR_OPTIONS = ['#F5C542', '#38BDF8', '#F43F5E', '#10B981', '#A855F7', '#FB923C'];

export const TeamManagerModal: React.FC<TeamManagerModalProps> = ({
  open,
  teams,
  onClose,
  onUpdateTeams,
  onResetScores,
  onResetAll,
}) => {
  if (!open) return null;

  const handleRename = (id: string, name: string) => {
    onUpdateTeams(teams.map((t) => (t.id === id ? { ...t, name } : t)));
  };

  const handleCycleEmoji = (id: string) => {
    onUpdateTeams(
      teams.map((t) => {
        if (t.id !== id) return t;
        const idx = EMOJI_OPTIONS.indexOf(t.emoji);
        return { ...t, emoji: EMOJI_OPTIONS[(idx + 1) % EMOJI_OPTIONS.length] };
      })
    );
  };

  const handleScoreChange = (id: string, val: string) => {
    const parsed = parseInt(val, 10);
    onUpdateTeams(
      teams.map((t) => (t.id === id ? { ...t, score: Number.isNaN(parsed) ? 0 : parsed } : t))
    );
  };

  const handleAddTeam = () => {
    if (teams.length >= 6) return;
    const preset = TEAM_PRESETS[teams.length % TEAM_PRESETS.length];
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: preset.name,
      color: COLOR_OPTIONS[teams.length % COLOR_OPTIONS.length],
      emoji: preset.emoji,
      score: 0,
    };
    onUpdateTeams([...teams, newTeam]);
  };

  const handleRemoveTeam = (id: string) => {
    if (teams.length <= 2) return;
    onUpdateTeams(teams.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="studio-card gold-border w-full max-w-2xl rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                Equipos en Plató
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configura entre 2 y 6 equipos. Haz clic en el icono para cambiarlo.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {teams.map((team) => (
            <div
              key={team.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-slate-950/60"
            >
              <button
                onClick={() => handleCycleEmoji(team.id)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl transition hover:scale-105 cursor-pointer"
                style={{
                  backgroundColor: `${team.color}22`,
                  border: `1px solid ${team.color}66`,
                }}
                title="Cambiar icono"
              >
                {team.emoji}
              </button>

              <input
                type="text"
                value={team.name}
                onChange={(e) => handleRename(team.id, e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-amber-500 dark:border-white/10 dark:bg-slate-900/90 dark:text-white dark:focus:border-amber-400"
                placeholder="Nombre del equipo"
              />

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Pts:</span>
                <input
                  type="number"
                  value={team.score}
                  onChange={(e) => handleScoreChange(team.id, e.target.value)}
                  className="font-mono-num w-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-right text-sm font-extrabold text-amber-700 outline-none focus:border-amber-500 dark:border-white/10 dark:bg-slate-900/90 dark:text-amber-300 dark:focus:border-amber-400"
                />
              </div>

              <button
                onClick={() => handleRemoveTeam(team.id)}
                disabled={teams.length <= 2}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200/70 text-slate-500 transition hover:bg-rose-100 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-30 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-300 cursor-pointer"
                title="Eliminar equipo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
          <button
            onClick={handleAddTeam}
            disabled={teams.length >= 6}
            className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Añadir equipo ({teams.length}/6)
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onResetScores}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Puntos a 0
            </button>
            <button
              onClick={onResetAll}
              className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200 dark:hover:bg-rose-500/25 cursor-pointer"
            >
              Reiniciar sesión
            </button>
            <button
              onClick={onClose}
              className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 cursor-pointer"
            >
              ¡Listo!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
