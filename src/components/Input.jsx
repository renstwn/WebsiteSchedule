import { forwardRef } from 'react'

/**
 * Design System — Input
 * Variants: default | filled
 * Also supports textarea via `as="textarea"`
 */
const base = [
  'w-full rounded-xl text-sm transition-colors duration-150',
  'text-secondary-900 dark:text-secondary-100',
  'placeholder:text-secondary-400 dark:placeholder:text-secondary-500',
  'focus-ring',
  'disabled:opacity-50 disabled:cursor-not-allowed',
].join(' ')

const variants = {
  default: [
    'bg-surface-light dark:bg-surface-card-dark',
    'border border-glass-border-light dark:border-glass-border-dark',
    'hover:border-secondary-300 dark:hover:border-secondary-600',
    'focus:border-secondary-400 dark:focus:border-secondary-500',
  ].join(' '),

  filled: [
    'bg-secondary-50 dark:bg-secondary-800',
    'border border-transparent',
    'hover:bg-secondary-100 dark:hover:bg-secondary-700',
    'focus:bg-surface-light dark:focus:bg-surface-card-dark',
    'focus:border-secondary-300 dark:focus:border-secondary-600',
  ].join(' '),
}

const sizes = {
  sm: 'px-3 py-2 text-xs',
  md: 'px-3.5 py-2.5 text-sm',
  lg: 'px-4 py-3 text-base',
}

const Input = forwardRef(function Input({
  className = '',
  variant = 'default',
  size = 'md',
  label,
  hint,
  error,
  as = 'input',
  id,
  ...props
}, ref) {
  const Tag = as === 'textarea' ? 'textarea' : 'input'

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="ds-overline text-secondary-500 dark:text-secondary-400"
        >
          {label}
          {props.required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}

      <Tag
        ref={ref}
        id={id}
        className={[
          base,
          variants[variant] || variants.default,
          sizes[size] || sizes.md,
          as === 'textarea' && 'resize-none',
          error && 'border-danger focus:border-danger focus:ring-danger/10',
          className,
        ].filter(Boolean).join(' ')}
        {...props}
      />

      {(hint || error) && (
        <p className={`text-xs ${error ? 'text-danger' : 'text-secondary-400 dark:text-secondary-500'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
})

export default Input
