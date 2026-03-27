/**
 * Design System — Card
 * Variants: default | glass | outlined
 * Layered depth: bg + inner highlight + soft shadow + glow hover
 */
const variants = {
  default: [
    'bg-white dark:bg-[#141416]',
    'border border-black/[0.06] dark:border-white/[0.08]',
    'shadow-sm dark:shadow-[0_2px_8px_rgba(0,0,0,0.3)]',
    '[box-shadow:var(--shadow-sm),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)]',
  ].join(' '),
  glass: 'glass',
  outlined: 'bg-transparent border border-black/[0.06] dark:border-white/[0.08]',
}

const paddings = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
}

export default function Card({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  hover = false,
}) {
  return (
    <div
      className={[
        'rounded-2xl',
        'transition-[box-shadow,border-color,transform] duration-200 ease-out',
        variants[variant] || variants.default,
        paddings[padding] || paddings.md,
        hover && 'hover:shadow-lg hover:dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:border-black/[0.1] dark:hover:border-white/[0.12] hover:scale-[1.02] active:scale-[0.98] cursor-pointer',
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  )
}
