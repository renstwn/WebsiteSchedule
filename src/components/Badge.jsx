/**
 * Design System — Badge
 * Variants: default | primary | success | warning | danger
 * Vercel-style: muted, subtle
 */
const variants = {
  default: 'bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400',
  primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400',
  success: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
  warning: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
  danger: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
}

export default function Badge({
  children,
  variant = 'default',
  className = '',
}) {
  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-medium',
        variants[variant] || variants.default,
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
