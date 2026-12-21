import React from 'react';
import { Minus, Plus, RotateCw } from 'lucide-react';
import type { Team } from '../types';

interface ScoreboardBarProps {
  teams: Team[];
  activeTeamIndex: number;
  onSelectTeam: (idx: number) => void;
  onNextTeam: () => void;
  onAdjustScore: (teamId: string, delta: number) => void;
}

export const ScoreboardBar: React.FC<ScoreboardBarProps> = ({
  teams,
  activeTeamIndex,
  onSelectTeam,
  onNextTeam,
  onAdjustScore,
}) => {
  return (
    <div className="border-b border-slate-200/80 bg-white/75 backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/65">
      <div className="mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto px-4 py-2">
        <button
          onClick={onNextTeam}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 transition hover:bg-amber-100 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300 dark:hover:bg-amber-400/20 cursor-pointer"
          title="Pasar el turno al siguiente equipo"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Turno</span>
        </button>

        <div className="flex flex-1 items-center gap-2">
          {teams.map((team, idx) => {
            const isActive = idx === activeTeamIndex;
            return (
              <div
                key={team.id}
                onClick={() => onSelectTeam(idx)}
                className={`group relative flex min-w-[175px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-1.5 transition-all ${
                  isActive
                    ? 'scale-[1.01] border-amber-400 bg-amber-50/90 shadow-md shadow-amber-500/15 dark:border-amber-400/70 dark:bg-slate-900/95'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-slate-900/40 dark:hover:border-white/25 dark:hover:bg-slate-900/70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base shadow-inner"
                    style={{
                      backgroundColor: `${team.color}24`,
                      border: `1px solid ${team.color}77`,
                    }}
                  >
                    {team.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`truncate text-xs font-extrabold sm:text-sm ${
                          isActive
                            ? 'text-slate-950 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {team.name.trim() || `Equipo ${idx + 1}`}
                      </span>
                    </div>
                    {isActive && (
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        En turno
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAdjustScore(team.id, -50);
                    }}
                    className="hidden h-6 w-6 items-center justify-center rounded-md bg-slate-200/80 text-slate-600 transition hover:bg-rose-100 hover:text-rose-700 group-hover:flex dark:bg-white/5 dark:text-slate-400 dark:hover:bg-rose-500/30 dark:hover:text-rose-200 cursor-pointer"
                    title="Restar 50 puntos"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span
                    className={`font-mono-num min-w-[44px] text-right text-lg font-extrabold sm:text-xl ${
                      isActive
                        ? 'text-amber-700 dark:text-amber-200'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {team.score}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAdjustScore(team.id, 50);
                    }}
                    className="hidden h-6 w-6 items-center justify-center rounded-md bg-slate-200/80 text-slate-600 transition hover:bg-emerald-100 hover:text-emerald-700 group-hover:flex dark:bg-white/5 dark:text-slate-400 dark:hover:bg-emerald-500/30 dark:hover:text-emerald-200 cursor-pointer"
                    title="Sumar 50 puntos extra"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
