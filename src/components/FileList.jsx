import { FileTypeIcon, IconTrash } from './Icons'

export default function FileList({ files, activeId, onSelect, onDelete }) {
  return (
    <div className="py-1">
      {files.map(file => {
        const isActive = file.id === activeId
        const ext = file.name.includes('.') ? file.name.split('.').pop() : ''

        return (
          <div
            key={file.id}
            className={`group relative flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-all duration-150 border-l-2 ${
              isActive
                ? 'border-l-primary-500 bg-primary-500/[0.08] dark:bg-primary-500/[0.06] text-secondary-900 dark:text-secondary-100'
                : 'border-l-transparent hover:bg-secondary-500/[0.04] dark:hover:bg-secondary-300/[0.04] text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-secondary-100'
            }`}
            onClick={() => onSelect(file.id)}
          >
            <FileTypeIcon filename={file.name} className="w-4 h-4 shrink-0" />

            <div className="flex-1 min-w-0">
              <p className={`text-[13px] truncate leading-tight ${isActive ? 'font-semibold' : 'font-normal'}`}>
                {file.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                {ext && (
                  <span className="text-[10px] text-secondary-400 dark:text-secondary-500 uppercase tracking-wider">{ext}</span>
                )}
                {file.category && (
                  <span className="text-[9px] px-1 py-0.5 rounded bg-secondary-100 dark:bg-secondary-800 text-secondary-400 dark:text-secondary-500">{file.category}</span>
                )}
              </div>
            </div>

            <button
              onClick={e => { e.stopPropagation(); onDelete(file.id) }}
              className="p-1 rounded-md text-secondary-300 dark:text-secondary-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-150"
              aria-label={`Hapus ${file.name}`}
            >
              <IconTrash className="w-3 h-3" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
