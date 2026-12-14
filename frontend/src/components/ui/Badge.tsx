import type { ReactNode } from 'react';
import clsx from 'clsx';

type BadgeTone = 'neutral' | 'signal' | 'resolve' | 'breach' | 'ink';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 dark:bg-ink-700 text-slate-600 dark:text-slate-300',
  signal: 'bg-signal-50 dark:bg-signal-950 text-signal-600 dark:text-signal-400',
  resolve: 'bg-resolve-50 dark:bg-resolve-950 text-resolve-600 dark:text-resolve-400',
  breach: 'bg-breach-50 dark:bg-breach-950 text-breach-600 dark:text-breach-400',
  ink: 'bg-ink-900 text-white',
};

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
