import { useState, useMemo, useCallback } from 'react'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameMonth, isSameDay,
  addMonths, subMonths, isToday, isBefore, parseISO
} from 'date-fns'
import { id as localeID } from 'date-fns/locale'
import useTasks from '../hooks/useTasks'
import TaskForm from '../components/TaskForm'
import TaskItem from '../components/TaskItem'
import EmptyState from '../components/EmptyState'
import { IconPlus, IconSearch, IconClose, IconCheckCircle, IconBolt, IconSparkles } from '../components/Icons'

/* ── Mini Calendar (date-fns powered) ─────────────────────── */
function MiniCalendar({ tasks, selectedDate, onSelectDate }) {
  const [viewDate, setViewDate] = useState(() => new Date())

  // Build full 6-week grid so layout never shifts
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate)
    const monthEnd = endOfMonth(viewDate)
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 })
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
    return eachDayOfInterval({ start: calStart, end: calEnd })
  }, [viewDate])

  // Map: "YYYY-MM-DD" → count of tasks
  const taskCountMap = useMemo(() => {
    const map = {}
    tasks.forEach(t => {
      if (t.date) map[t.date] = (map[t.date] || 0) + 1
    })
    return map
  }, [tasks])

  const selectedParsed = selectedDate ? parseISO(selectedDate) : null

  function handleGoToday() {
    setViewDate(new Date())
    onSelectDate(null)
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-5">

      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setViewDate(d => subMonths(d, 1))} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 text-secondary-500 dark:text-secondary-400 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <button onClick={handleGoToday} className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
          {format(viewDate, 'MMMM yyyy', { locale: localeID })}
        </button>
        <button onClick={() => setViewDate(d => addMonths(d, 1))} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 text-secondary-500 dark:text-secondary-400 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 mb-1">
        {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
          <div key={d} className="text-center text-[11px] font-medium text-secondary-400 dark:text-secondary-500 py-1">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {calendarDays.map((day, i) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const inMonth = isSameMonth(day, viewDate)
          const today = isToday(day)
          const selected = selectedParsed && isSameDay(day, selectedParsed)
          const count = taskCountMap[dateStr] || 0
          const overdue = count > 0 && !selected && isBefore(day, new Date()) && !isToday(day)

          return (
            <button
              key={i}
              onClick={() => onSelectDate(selected ? null : dateStr)}
              className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-[13px] transition-all duration-150
                ${!inMonth ? 'text-secondary-300 dark:text-secondary-600' :
                  selected ? 'bg-primary-600 text-white font-semibold shadow-md shadow-primary-500/25' :
                  today ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-semibold ring-1 ring-primary-200 dark:ring-primary-500/30' :
                  'text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800/60'}
              `}
            >
              {format(day, 'd')}
              {count > 0 && (
                <span className={`absolute -bottom-0.5 flex items-center justify-center transition-all
                  ${selected ? 'opacity-0' :
                    count > 1 ? 'w-3.5 h-3.5 rounded-full text-[8px] font-bold' :
                    'w-1.5 h-1.5 rounded-full'}
                  ${overdue ? 'bg-red-500 text-white' : 'bg-primary-500 text-white'}
                `}>
                  {count > 1 ? count : ''}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Today shortcut */}
      {!isSameMonth(viewDate, new Date()) && (
        <button onClick={handleGoToday} className="mt-3 w-full py-1.5 text-[12px] font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-lg transition-colors">
          ← Hari Ini
        </button>
      )}
    </div>
  )
}

/* ── Tasks for selected date widget ───────────────────────── */
function DateTasksWidget({ tasks, selectedDate, onToggle }) {
  const dateTasks = useMemo(() => {
    if (!selectedDate) return []
    return tasks.filter(t => t.date === selectedDate)
  }, [tasks, selectedDate])

  if (!selectedDate) return null

  const parsed = parseISO(selectedDate)
  const label = format(parsed, 'd MMMM yyyy', { locale: localeID })
  const completedCount = dateTasks.filter(t => t.completed).length

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13px] font-semibold text-secondary-800 dark:text-secondary-200">{label}</h3>
        {dateTasks.length > 0 && (
          <span className="text-[11px] text-secondary-400 dark:text-secondary-500">
            {completedCount}/{dateTasks.length}
          </span>
        )}
      </div>
      {dateTasks.length > 0 ? (
        <div className="space-y-2">
          {dateTasks.map(t => (
            <button key={t.id} onClick={() => onToggle(t.id)} className="w-full flex items-center gap-2.5 group text-left">
              <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors
                ${t.completed
                  ? 'bg-emerald-500 border-emerald-500'
                  : 'border-secondary-300 dark:border-secondary-600 group-hover:border-primary-400'}`}>
                {t.completed && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                )}
              </span>
              <span className={`text-[13px] truncate transition-colors ${t.completed ? 'line-through text-secondary-400 dark:text-secondary-500' : 'text-secondary-700 dark:text-secondary-300'}`}>
                {t.title}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-secondary-400 dark:text-secondary-500 text-center py-3">
          Tidak ada task di tanggal ini
        </p>
      )}
    </div>
  )
}

/* ── Upcoming tasks sidebar widget ────────────────────────── */
function UpcomingWidget({ tasks }) {
  const upcoming = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    return tasks
      .filter(t => !t.completed && t.date && t.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5)
  }, [tasks])

  if (upcoming.length === 0) return null

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-5">
      <h3 className="text-[13px] font-semibold text-secondary-800 dark:text-secondary-200 mb-3">Mendatang</h3>
      <div className="space-y-2.5">
        {upcoming.map(t => {
          const d = parseISO(t.date)
          return (
            <div key={t.id} className="flex items-start gap-2.5">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-secondary-700 dark:text-secondary-300 truncate">{t.title}</p>
                <p className="text-[11px] text-secondary-400 dark:text-secondary-500">
                  {format(d, 'd MMM', { locale: localeID })}
                  {isToday(d) && <span className="ml-1.5 text-primary-500 font-medium">Hari ini</span>}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const FILTERS = ['Semua', 'Aktif', 'Selesai']

/* ── Date grouping helpers ────────────────────────────────── */
function toDateKey(dateStr) {
  if (!dateStr) return 'no-date'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(dateStr + 'T00:00:00')
  const diff = Math.floor((d - today) / 86400000)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff === 1) return 'tomorrow'
  if (diff <= 7) return 'this-week'
  return 'later'
}

const GROUP_META = {
  overdue:     { label: 'Terlambat',     color: 'text-red-500 dark:text-red-400',     dot: 'bg-red-500' },
  today:       { label: 'Hari Ini',      color: 'text-primary-600 dark:text-primary-400', dot: 'bg-primary-500' },
  tomorrow:    { label: 'Besok',         color: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  'this-week': { label: 'Minggu Ini',    color: 'text-secondary-600 dark:text-secondary-400', dot: 'bg-secondary-400' },
  later:       { label: 'Nanti',         color: 'text-secondary-500 dark:text-secondary-500', dot: 'bg-secondary-300 dark:bg-secondary-600' },
  'no-date':   { label: 'Tanpa Tanggal', color: 'text-secondary-400 dark:text-secondary-500', dot: 'bg-secondary-300 dark:bg-secondary-600' },
}

const GROUP_ORDER = ['overdue', 'today', 'tomorrow', 'this-week', 'later', 'no-date']

function groupTasks(tasks) {
  const map = {}
  tasks.forEach(t => {
    const key = toDateKey(t.date)
    if (!map[key]) map[key] = []
    map[key].push(t)
  })
  return GROUP_ORDER.filter(k => map[k]?.length).map(k => ({ key: k, ...GROUP_META[k], tasks: map[k] }))
}

/* ── Progress ring (tiny SVG) ─────────────────────────────── */
function ProgressRing({ percent, size = 40, stroke = 3.5 }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (percent / 100) * circ
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-secondary-100 dark:stroke-secondary-800" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        className="stroke-primary-500 transition-all duration-500 ease-out" />
    </svg>
  )
}

export default function Schedule() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask } = useTasks()
  const [editingTask, setEditingTask] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('Semua')
  const [search, setSearch] = useState('')

  const filteredTasks = useMemo(() => {
    let result = tasks
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      )
    }
    if (filter === 'Aktif') result = result.filter(t => !t.completed)
    if (filter === 'Selesai') result = result.filter(t => t.completed)
    return result
  }, [tasks, filter, search])

  const counts = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    done: tasks.filter(t => t.completed).length,
  }), [tasks])

  const percent = counts.total ? Math.round((counts.done / counts.total) * 100) : 0
  const groups = useMemo(() => groupTasks(filteredTasks), [filteredTasks])

  function handleAdd(title, description, date) {
    addTask(title, description, date)
    setShowForm(false)
  }

  function handleUpdate(title, description, date) {
    updateTask(editingTask.id, title, description, date)
    setEditingTask(null)
  }

  function handleEdit(task) {
    setEditingTask(task)
    setShowForm(true)
  }

  function handleCancel() {
    setEditingTask(null)
    setShowForm(false)
  }

  function handleDelete(id) {
    if (editingTask?.id === id) {
      setEditingTask(null)
      setShowForm(false)
    }
    deleteTask(id)
  }

  const [selectedDate, setSelectedDate] = useState(null)

  // If a calendar date is selected, additionally filter by that date
  const displayTasks = useMemo(() => {
    if (!selectedDate) return filteredTasks
    return filteredTasks.filter(t => t.date === selectedDate)
  }, [filteredTasks, selectedDate])

  const displayGroups = useMemo(() => groupTasks(displayTasks), [displayTasks])

  return (
    <div className="w-full max-w-7xl mx-auto">

      {/* ── Two-column grid: Tasks (left) + Calendar (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* ── Left column: stats + task list (2/3 width) ── */}
        <div className="lg:col-span-2 space-y-5 min-w-0">

          {/* ── Stats header ── */}
          <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-6 sm:p-8">
        <div className="flex items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100 tracking-tight">Schedule</h2>
            <p className="text-secondary-400 dark:text-secondary-500 mt-0.5 text-sm">
              Kelola task harianmu
            </p>

            {/* Progress bar */}
            {counts.total > 0 && (
              <div className="mt-4 max-w-md">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[12px] font-medium text-secondary-500 dark:text-secondary-400">
                    {counts.done}/{counts.total} selesai
                  </span>
                  <span className="text-[12px] font-semibold text-primary-600 dark:text-primary-400">{percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-400 transition-all duration-500 ease-out"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Mini stat pills */}
            <div className="flex items-center gap-2.5 mt-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-500/10 text-[12px] font-semibold text-primary-600 dark:text-primary-400">
                <IconBolt className="w-3.5 h-3.5" />
                {counts.active} aktif
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                <IconCheckCircle className="w-3.5 h-3.5" />
                {counts.done} selesai
              </span>
            </div>
          </div>

          {/* Progress ring */}
          {counts.total > 0 && (
            <div className="relative shrink-0">
              <ProgressRing percent={percent} size={64} stroke={4.5} />
              <span className="absolute inset-0 flex items-center justify-center text-[12px] font-bold text-secondary-700 dark:text-secondary-300">
                {percent}%
              </span>
            </div>
          )}
        </div>
      </div>

          {/* Actions row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400 dark:text-secondary-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Cari task..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#141416] text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 dark:placeholder-secondary-500 focus:outline-none focus:border-primary-500/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)] dark:focus:shadow-[0_0_0_3px_rgba(59,130,246,0.12)] transition-all duration-200 [box-shadow:0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.5)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.03)]"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-300 hover:text-secondary-500 dark:text-secondary-500 dark:hover:text-secondary-300 transition-colors duration-150"
                >
                  <IconClose className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => { setEditingTask(null); setShowForm(s => !s) }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/30 transition-all duration-150 shrink-0"
            >
              <IconPlus className="w-4 h-4" />
              {showForm && !editingTask ? 'Tutup Form' : 'Tambah Task'}
            </button>
          </div>

          {/* Form (add / edit) */}
          {showForm && (
            <TaskForm
              editingTask={editingTask}
              onSubmit={editingTask ? handleUpdate : handleAdd}
              onCancel={handleCancel}
            />
          )}

          {/* Filter pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="px-3 py-1.5 rounded-xl text-[13px] font-medium whitespace-nowrap bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-500/20 flex items-center gap-1.5 transition-all duration-150"
              >
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                <IconClose className="w-3 h-3" />
              </button>
            )}
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all duration-150 ${
                  filter === f
                    ? 'bg-secondary-900 dark:bg-secondary-100 text-white dark:text-secondary-900'
                    : 'bg-white dark:bg-[#141416] text-secondary-500 dark:text-secondary-400 border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.14] [box-shadow:0_1px_2px_rgba(0,0,0,0.04)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.2)]'
                }`}
              >
                {f}
                <span className={`ml-1.5 text-[11px] ${
                  filter === f ? 'text-secondary-300 dark:text-secondary-600' : 'text-secondary-400 dark:text-secondary-500'
                }`}>
                  {f === 'Semua' ? counts.total : f === 'Aktif' ? counts.active : counts.done}
                </span>
              </button>
            ))}
          </div>

          {/* Date filter label */}
          {selectedDate && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary-50/60 dark:bg-primary-500/[0.06] border border-primary-100 dark:border-primary-500/10">
              <svg className="w-4 h-4 text-primary-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span className="text-[13px] font-medium text-primary-700 dark:text-primary-300">
                Task tanggal: <span className="font-semibold">{format(parseISO(selectedDate), 'd MMMM yyyy', { locale: localeID })}</span>
              </span>
              <span className="text-[12px] text-primary-500/70 dark:text-primary-400/60">
                ({displayTasks.length} task)
              </span>
              <button onClick={() => setSelectedDate(null)} className="ml-auto p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-500/15 text-primary-500 transition-colors">
                <IconClose className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ── Task list (grouped by date) ── */}
          {displayTasks.length > 0 ? (
            <div className="space-y-4">
              {displayGroups.map(g => (
                <div key={g.key}>
                  {/* Group header */}
                  <div className="flex items-center gap-2 mb-2.5 px-1">
                    <span className={`w-2 h-2 rounded-full ${g.dot}`} />
                    <span className={`text-[12px] font-semibold uppercase tracking-wider ${g.color}`}>
                      {g.label}
                    </span>
                    <span className="text-[11px] text-secondary-400 dark:text-secondary-500 font-medium">
                      {g.tasks.length}
                    </span>
                    <div className="flex-1 h-px bg-secondary-100 dark:bg-secondary-800 ml-1" />
                  </div>

                  {/* Task cards */}
                  <div className="space-y-2">
                    {g.tasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={toggleTask}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)]">
              {filter !== 'Semua' || search || selectedDate ? (
                <EmptyState
                  illustration="search"
                  title="Tidak ditemukan"
                  description={`Tidak ada task yang cocok dengan ${search ? 'pencarian' : selectedDate ? 'tanggal' : 'filter'} ini.`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 sm:py-16 text-center px-8">
                  {/* Enhanced illustration */}
                  <div className="relative mb-6">
                    <div className="absolute -inset-4 bg-primary-500/5 dark:bg-primary-500/10 rounded-full blur-xl" />
                    <div className="relative">
                      <svg className="w-32 h-32" viewBox="0 0 120 120" fill="none">
                        <rect x="28" y="26" width="64" height="78" rx="10" className="fill-secondary-50 dark:fill-secondary-800/60" />
                        <rect x="28" y="26" width="64" height="78" rx="10" className="stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
                        <rect x="42" y="18" width="36" height="16" rx="5" className="fill-white dark:fill-[#141416]" />
                        <rect x="42" y="18" width="36" height="16" rx="5" className="stroke-secondary-200 dark:stroke-secondary-700" strokeWidth="1.5" />
                        <rect x="51" y="22" width="18" height="8" rx="2.5" className="fill-primary-200 dark:fill-primary-700" />
                        <rect x="40" y="48" width="40" height="5" rx="2.5" className="fill-secondary-100 dark:fill-secondary-700" />
                        <rect x="40" y="58" width="30" height="5" rx="2.5" className="fill-secondary-100 dark:fill-secondary-700" />
                        <rect x="40" y="68" width="35" height="5" rx="2.5" className="fill-secondary-100 dark:fill-secondary-700" />
                        <rect x="40" y="78" width="25" height="5" rx="2.5" className="fill-secondary-100 dark:fill-secondary-700" />
                        <circle cx="92" cy="86" r="18" className="fill-primary-500" />
                        <path d="M83 86l6 6 12-12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="20" cy="44" r="3" className="fill-primary-200 dark:fill-primary-700 animate-pulse" />
                        <circle cx="106" cy="38" r="2.5" className="fill-amber-300 dark:fill-amber-600 animate-pulse" style={{ animationDelay: '0.5s' }} />
                        <circle cx="16" cy="74" r="2" className="fill-emerald-200 dark:fill-emerald-700 animate-pulse" style={{ animationDelay: '1s' }} />
                      </svg>
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-secondary-800 dark:text-secondary-200 mb-1.5">
                    Belum ada task
                  </h3>
                  <p className="text-[13px] text-secondary-400 dark:text-secondary-500 max-w-sm mb-5">
                    Mulai hari yang produktif dengan menambah task pertamamu.
                  </p>

                  <button
                    onClick={() => { setEditingTask(null); setShowForm(true) }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white text-sm font-medium rounded-xl shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 transition-all duration-200"
                  >
                    <IconPlus className="w-4 h-4" />
                    Tambah Task Pertama
                  </button>

                  {/* Tips */}
                  <div className="mt-6 flex items-start gap-2 px-4 py-3 rounded-xl bg-primary-50/60 dark:bg-primary-500/[0.06] border border-primary-100 dark:border-primary-500/10 max-w-sm">
                    <IconSparkles className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                    <p className="text-[12px] text-primary-700 dark:text-primary-300 text-left leading-relaxed">
                      <span className="font-semibold">Tips:</span> Mulai dari task kecil — pecah pekerjaan besar jadi langkah-langkah kecil yang bisa diselesaikan hari ini.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right column: Calendar + Date tasks + Upcoming (1/3 width) ── */}
        <div className="space-y-5 lg:sticky lg:top-6">
          <MiniCalendar tasks={tasks} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          <DateTasksWidget tasks={tasks} selectedDate={selectedDate} onToggle={toggleTask} />
          <UpcomingWidget tasks={tasks} />
        </div>
      </div>
    </div>
  )
}
