import { IconEdit, IconTrash, IconCheck, IconCalendar } from './Icons'

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const { id, title, description, date, completed } = task

  return (
    <div
      className={`group relative rounded-2xl border bg-white dark:bg-[#141416] p-4 transition-all duration-200 ease-out ${
        completed
          ? 'border-black/[0.04] dark:border-white/[0.04] opacity-60 hover:opacity-80'
          : 'border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.1] dark:hover:border-white/[0.12] hover:[box-shadow:0_4px_12px_rgba(0,0,0,0.06)] dark:hover:[box-shadow:0_4px_16px_rgba(0,0,0,0.3)] hover:scale-[1.01] active:scale-[0.99]'
      } [box-shadow:0_1px_3px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.03)]`}
    >
      <div className="flex items-start gap-3">
        {/* Modern checkbox */}
        <button
          onClick={() => onToggle(id)}
          className={`mt-0.5 shrink-0 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
            completed
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
              : 'border-secondary-300 dark:border-secondary-600 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10'
          }`}
          aria-label={completed ? 'Tandai belum selesai' : 'Tandai selesai'}
        >
          {completed && <IconCheck className="w-2.5 h-2.5" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className={`text-[13px] font-medium transition-colors duration-150 ${
              completed
                ? 'line-through text-secondary-400 dark:text-secondary-500'
                : 'text-secondary-900 dark:text-secondary-100'
            }`}>
              {title}
            </p>

            {/* Status badge */}
            {completed ? (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20">
                Selesai
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 ring-1 ring-primary-500/20">
                Aktif
              </span>
            )}
          </div>

          {description && (
            <p className="text-[12px] text-secondary-400 dark:text-secondary-500 line-clamp-2 leading-relaxed">{description}</p>
          )}

          {date && (
            <div className="flex items-center gap-1 mt-1.5">
              <IconCalendar className="w-3 h-3 text-secondary-400 dark:text-secondary-500" />
              <p className="text-[11px] text-secondary-400 dark:text-secondary-500 font-medium">
                {new Date(date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
            aria-label="Edit task"
          >
            <IconEdit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(id)}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors duration-150"
            aria-label="Hapus task"
          >
            <IconTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
