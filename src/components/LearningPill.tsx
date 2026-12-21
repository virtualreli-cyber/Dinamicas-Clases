import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

interface LearningPillProps {
  title?: string;
  explanation: string;
  citation?: string;
}

export const LearningPill: React.FC<LearningPillProps> = ({
  title = '¿Sabías qué…?',
  explanation,
  citation,
}) => {
  return (
    <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50/80 to-sky-50 p-4 shadow-md dark:border-amber-400/35 dark:from-amber-500/15 dark:via-amber-400/10 dark:to-sky-500/10">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-200/80 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {title}
            </span>
            {citation && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100/80 px-2.5 py-0.5 text-[11px] font-bold text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200">
                <BookOpen className="h-3 w-3" />
                {citation}
              </span>
            )}
          </div>
          <p className="mt-1 text-base font-medium leading-relaxed text-slate-800 dark:text-slate-100 sm:text-lg">
            {explanation}
          </p>
        </div>
      </div>
    </div>
  );
};
