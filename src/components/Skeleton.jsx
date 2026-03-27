/**
 * Design System — Skeleton
 * Shimmer loading placeholder
 * Shapes: text | circle | card | rect
 */
export default function Skeleton({ shape = 'text', className = '', lines = 1 }) {
  if (shape === 'circle') {
    return <div className={`skeleton w-10 h-10 !rounded-full ${className}`} />
  }

  if (shape === 'card') {
    return (
      <div className={`rounded-2xl border border-glass-border-light dark:border-glass-border-dark p-5 space-y-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="skeleton w-10 h-10 !rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-3/5" />
            <div className="skeleton h-3 w-2/5" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-4/5" />
        </div>
      </div>
    )
  }

  if (shape === 'rect') {
    return <div className={`skeleton h-20 w-full ${className}`} />
  }

  // text — render N lines
  return (
    <div className={`space-y-2.5 ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="skeleton h-3.5"
          style={{ width: i === lines - 1 && lines > 1 ? '65%' : '100%' }}
        />
      ))}
    </div>
  )
}

/**
 * Skeleton row — avatar + text line  (for lists)
 */
export function SkeletonRow({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="skeleton w-2.5 h-2.5 !rounded-full shrink-0" />
      <div className="skeleton h-4 flex-1" />
      <div className="skeleton h-5 w-14 !rounded-md" />
    </div>
  )
}
