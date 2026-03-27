/**
 * Design System — Button
 * Variants: primary | secondary | ghost | danger
 * Vercel-style: clean, no heavy shadows
 */
const base = [
  'inline-flex items-center justify-center gap-2',
  'font-medium select-none whitespace-nowrap',
  'rounded-xl',
  'transition-all duration-150 ease-out',
  'active:scale-[0.97]',
  'focus-ring',
  'disabled:opacity-50 disabled:pointer-events-none',
].join(' ')

const variants = {
  primary: [
    'bg-primary-600 text-white',
    'hover:bg-primary-700',
    'shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/30',
  ].join(' '),

  secondary: [
    'bg-surface-light dark:bg-surface-card-dark text-secondary-700 dark:text-secondary-200',
    'hover:bg-secondary-50 dark:hover:bg-secondary-700',
    'border border-glass-border-light dark:border-glass-border-dark',
  ].join(' '),

  ghost: [
    'text-secondary-500 dark:text-secondary-400',
    'hover:bg-secondary-100 dark:hover:bg-secondary-800',
    'hover:text-secondary-700 dark:hover:text-secondary-200',
  ].join(' '),

  danger: [
    'bg-danger text-white',
    'hover:bg-red-600',
  ].join(' '),
}

const sizes = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-3.5 py-2',
  lg: 'text-sm px-4 py-2.5',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      className={[
        base,
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}
