import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import clsx from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-ink-900 dark:text-slate-50">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={clsx(errorId, hintId) || undefined}
          className={clsx(
            'h-10 rounded border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-3 text-sm text-ink-900 dark:text-slate-50',
            'placeholder:text-slate-400',
            'focus:border-ink-600 focus:outline-none focus:ring-1 focus:ring-ink-600',
            error && 'border-breach-400 focus:border-breach-400 focus:ring-breach-400',
            className
          )}
          {...rest}
        />
        {error && (
          <span id={errorId} className="text-xs text-breach-400">
            {error}
          </span>
        )}
        {!error && hint && (
          <span id={hintId} className="text-xs text-slate-400">
            {hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
