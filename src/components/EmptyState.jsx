/**
 * Design System — EmptyState
 * Engaging empty state with illustration, title, description, and optional CTA
 */
import Button from './Button'

const illustrations = {
  tasks: (
    <svg className="w-28 h-28" viewBox="0 0 120 120" fill="none">
      {/* Clipboard body */}
      <rect x="30" y="28" width="60" height="76" rx="8" className="fill-secondary-100 dark:fill-secondary-800" />
      <rect x="30" y="28" width="60" height="76" rx="8" className="stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      {/* Clipboard clip */}
      <rect x="44" y="20" width="32" height="16" rx="4" className="fill-surface-light dark:fill-surface-dark" />
      <rect x="44" y="20" width="32" height="16" rx="4" className="stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      <rect x="52" y="24" width="16" height="8" rx="2" className="fill-primary-200 dark:fill-primary-800" />
      {/* Lines */}
      <rect x="42" y="50" width="36" height="4" rx="2" className="fill-secondary-200 dark:fill-secondary-700" />
      <rect x="42" y="60" width="28" height="4" rx="2" className="fill-secondary-200 dark:fill-secondary-700" />
      <rect x="42" y="70" width="32" height="4" rx="2" className="fill-secondary-200 dark:fill-secondary-700" />
      {/* Checkmark circle */}
      <circle cx="88" cy="84" r="16" className="fill-primary-500" />
      <path d="M80 84l5 5 10-10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Decoration dots */}
      <circle cx="22" cy="48" r="3" className="fill-accent-200 dark:fill-accent-700" />
      <circle cx="100" cy="40" r="2" className="fill-primary-200 dark:fill-primary-700" />
      <circle cx="18" cy="72" r="2" className="fill-primary-200 dark:fill-primary-700" />
    </svg>
  ),
  files: (
    <svg className="w-28 h-28" viewBox="0 0 120 120" fill="none">
      {/* Folder back */}
      <path d="M20 38c0-4.418 3.582-8 8-8h18l8 10h38c4.418 0 8 3.582 8 8v44c0 4.418-3.582 8-8 8H28c-4.418 0-8-3.582-8-8V38z" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      {/* File in folder */}
      <rect x="40" y="52" width="32" height="38" rx="4" className="fill-surface-light dark:fill-surface-dark stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      {/* File lines */}
      <rect x="48" y="62" width="16" height="3" rx="1.5" className="fill-secondary-200 dark:fill-secondary-700" />
      <rect x="48" y="69" width="12" height="3" rx="1.5" className="fill-secondary-200 dark:fill-secondary-700" />
      <rect x="48" y="76" width="14" height="3" rx="1.5" className="fill-secondary-200 dark:fill-secondary-700" />
      {/* Code bracket */}
      <circle cx="92" cy="88" r="14" className="fill-amber-500" />
      <path d="M86 85l-3 3 3 3M91 85l3 3-3 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Decoration dots */}
      <circle cx="16" cy="56" r="3" className="fill-accent-200 dark:fill-accent-700" />
      <circle cx="104" cy="36" r="2" className="fill-amber-200 dark:fill-amber-700" />
    </svg>
  ),
  activity: (
    <svg className="w-28 h-28" viewBox="0 0 120 120" fill="none">
      {/* Timeline line */}
      <line x1="36" y1="24" x2="36" y2="96" className="stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="2" strokeDasharray="4 4" />
      {/* Timeline dots */}
      <circle cx="36" cy="36" r="6" className="fill-primary-100 dark:fill-primary-900 stroke-primary-300 dark:stroke-primary-700" strokeWidth="1.5" />
      <circle cx="36" cy="60" r="6" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-300 dark:stroke-secondary-700" strokeWidth="1.5" />
      <circle cx="36" cy="84" r="6" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-300 dark:stroke-secondary-700" strokeWidth="1.5" />
      {/* Cards */}
      <rect x="50" y="26" width="48" height="20" rx="6" className="fill-primary-50 dark:fill-primary-900/30 stroke-primary-200 dark:stroke-primary-800" strokeWidth="1.5" />
      <rect x="58" y="33" width="24" height="3" rx="1.5" className="fill-primary-300 dark:fill-primary-700" />
      <rect x="58" y="39" width="16" height="3" rx="1.5" className="fill-primary-200 dark:fill-primary-800" />
      <rect x="50" y="50" width="48" height="20" rx="6" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      <rect x="58" y="57" width="20" height="3" rx="1.5" className="fill-secondary-300 dark:fill-secondary-600" />
      <rect x="50" y="74" width="48" height="20" rx="6" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      <rect x="58" y="81" width="18" height="3" rx="1.5" className="fill-secondary-300 dark:fill-secondary-600" />
      {/* Sparkle */}
      <circle cx="104" cy="28" r="2.5" className="fill-accent-300 dark:fill-accent-600" />
      <circle cx="14" cy="50" r="2" className="fill-primary-200 dark:fill-primary-700" />
    </svg>
  ),
  search: (
    <svg className="w-28 h-28" viewBox="0 0 120 120" fill="none">
      {/* Magnifier glass */}
      <circle cx="52" cy="52" r="28" className="fill-secondary-100 dark:fill-secondary-800 stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="2" />
      <circle cx="52" cy="52" r="18" className="fill-surface-light dark:fill-surface-dark stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
      {/* Handle */}
      <line x1="72" y1="72" x2="96" y2="96" className="stroke-secondary-300 dark:stroke-secondary-600" strokeWidth="6" strokeLinecap="round" />
      {/* X in glass */}
      <path d="M46 46l12 12M58 46l-12 12" className="stroke-secondary-300 dark:stroke-secondary-600" strokeWidth="2" strokeLinecap="round" />
      {/* Decoration */}
      <circle cx="20" cy="32" r="3" className="fill-accent-200 dark:fill-accent-700" />
      <circle cx="94" cy="30" r="2" className="fill-primary-200 dark:fill-primary-700" />
    </svg>
  ),
}

export default function EmptyState({
  illustration = 'tasks',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-10 sm:py-14 text-center ${className}`}>
      {/* Illustration */}
      <div className="mb-4 opacity-60">
        {typeof illustration === 'string' ? illustrations[illustration] : illustration}
      </div>

      {/* Title */}
      {title && (
        <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400 mb-1">
          {title}
        </h3>
      )}

      {/* Description */}
      {description && (
        <p className="text-[13px] text-secondary-400 dark:text-secondary-500 max-w-xs">
          {description}
        </p>
      )}

      {/* CTA */}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  )
}
