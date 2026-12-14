import type { ReactNode } from 'react';
import clsx from 'clsx';

type Tone = 'neutral' | 'breach' | 'resolve';

interface StatCardProps {
  label: string;
  value: string | number;
  tone?: Tone;
  icon?: ReactNode;
}

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-surface-card dark:bg-ink-800 border-slate-100 dark:border-ink-700',
  breach: 'bg-breach-50 dark:bg-breach-950 border-breach-200/60 dark:border-breach-400',
  resolve: 'bg-resolve-50 dark:bg-resolve-950 border-resolve-200/60 dark:border-resolve-400',
};

const valueToneClasses: Record<Tone, string> = {
  neutral: 'text-ink-900 dark:text-slate-50',
  breach: 'text-breach-600 dark:text-breach-400',
  resolve: 'text-resolve-600 dark:text-resolve-400',
};

const labelToneClasses: Record<Tone, string> = {
  neutral: 'text-slate-400',
  breach: 'text-breach-600/80 dark:text-breach-400',
  resolve: 'text-resolve-600/80 dark:text-resolve-400',
};

export function StatCard({ label, value, tone = 'neutral', icon }: StatCardProps) {
  return (
    <div className={clsx('rounded-lg border p-4', toneClasses[tone])}>
      <div className="flex items-center justify-between">
        <span className={clsx('text-xs', labelToneClasses[tone])}>{label}</span>
        {icon}
      </div>
      <div className={clsx('mt-1.5 font-display text-2xl font-medium', valueToneClasses[tone])}>
        {value}
      </div>
    </div>
  );
}
