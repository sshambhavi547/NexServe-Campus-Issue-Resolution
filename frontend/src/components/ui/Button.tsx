import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-ink-900 text-white hover:bg-ink-800 disabled:bg-slate-200 dark:disabled:bg-ink-700 disabled:text-slate-400',
  secondary:
    'bg-white dark:bg-ink-800 text-ink-900 dark:text-slate-50 border border-slate-200 dark:border-ink-700 hover:bg-slate-50 dark:hover:bg-ink-800 disabled:text-slate-400',
  ghost: 'bg-transparent text-ink-900 dark:text-slate-50 hover:bg-slate-100 dark:hover:bg-ink-700 disabled:text-slate-400',
  danger: 'bg-breach-400 text-white hover:bg-breach-600 disabled:bg-slate-200 dark:disabled:bg-ink-700 disabled:text-slate-400',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading, disabled, className, children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded font-medium transition-colors',
          'disabled:cursor-not-allowed',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...rest}
      >
        {isLoading && (
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
