import { useState, useEffect, useRef } from 'react'

const emptyForm = { title: '', description: '', date: '' }

export default function TaskForm({ onSubmit, editingTask, onCancel }) {
  const [form, setForm] = useState(emptyForm)
  const titleRef = useRef(null)

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description,
        date: editingTask.date,
      })
      titleRef.current?.focus()
    } else {
      setForm(emptyForm)
    }
  }, [editingTask])

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    onSubmit(form.title, form.description, form.date)
    setForm(emptyForm)
  }

  const inputClass = 'w-full rounded-xl border border-black/[0.06] dark:border-white/[0.08] px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100 bg-white dark:bg-[#141416] placeholder-secondary-400 dark:placeholder-secondary-500 focus:outline-none focus:border-primary-500/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)] dark:focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] transition-all duration-200 [box-shadow:0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.5)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.03)]'

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#141416] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-5 space-y-4 animate-scale-in"
    >
      <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
        {editingTask ? 'Edit Task' : 'Tambah Task Baru'}
      </h3>

      {/* Title */}
      <div>
        <label htmlFor="task-title" className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-1.5">
          Title <span className="text-red-400">*</span>
        </label>
        <input
          ref={titleRef}
          id="task-title"
          type="text"
          required
          maxLength={120}
          placeholder="Nama task..."
          value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="task-desc" className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-1.5">
          Description
        </label>
        <textarea
          id="task-desc"
          rows={2}
          maxLength={500}
          placeholder="Deskripsi singkat (opsional)"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Date */}
      <div>
        <label htmlFor="task-date" className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-1.5">
          Date
        </label>
        <input
          id="task-date"
          type="date"
          value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          className={inputClass}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/30 transition-all duration-150"
        >
          {editingTask ? 'Simpan' : 'Tambah'}
        </button>
        {editingTask && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-white dark:bg-[#141416] text-secondary-600 dark:text-secondary-300 text-sm font-medium rounded-xl border border-black/[0.06] dark:border-white/[0.08] hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-all duration-200 [box-shadow:0_1px_2px_rgba(0,0,0,0.04)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.2)]"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  )
}
