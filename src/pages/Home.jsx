import { useState, useRef, useMemo } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import useTasks from '../hooks/useTasks'
import useFiles from '../hooks/useFiles'
import {
  IconDownload, IconUpload, IconChartBar, IconCheckCircle,
  IconDocumentText, IconBolt, IconSparkles, IconArrowRight,
  IconClock, IconShield, IconPlus, IconCalendar, IconFolder,
} from '../components/Icons'

/* ── Mini sparkline (pure SVG, no library) ─────────── */
function Sparkline({ data, color = '#3b82f6', height = 32, width = 80 }) {
  if (!data || data.length < 2) return null
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={width} height={height} className="shrink-0 opacity-60">
      <polyline fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  )
}

/* ── Trend arrow ───────────────────────────────────── */
function TrendBadge({ value, label }) {
  if (value === 0) return <span className="text-[10px] text-secondary-400">{label}</span>
  const up = value > 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
      <svg width="10" height="10" viewBox="0 0 10 10" className={up ? '' : 'rotate-180'}>
        <path d="M5 2L8.5 6.5H1.5L5 2Z" fill="currentColor" />
      </svg>
      {Math.abs(value)}{label}
    </span>
  )
}

/* ── Stat card config with colors ──────────────────── */
const STAT_CONFIG = [
  {
    key: 'total',
    label: 'Total Tasks',
    subtitle: 'Semua task terdaftar',
    icon: IconChartBar,
    iconBg: 'bg-violet-50 dark:bg-violet-500/10',
    iconColor: 'text-violet-500',
    sparkColor: '#8b5cf6',
    accentRing: 'ring-violet-500/10',
  },
  {
    key: 'done',
    label: 'Completed',
    subtitle: 'Task yang selesai',
    icon: IconCheckCircle,
    iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    sparkColor: '#10b981',
    accentRing: 'ring-emerald-500/10',
  },
  {
    key: 'files',
    label: 'Files',
    subtitle: 'File code tersimpan',
    icon: IconDocumentText,
    iconBg: 'bg-amber-50 dark:bg-amber-500/10',
    iconColor: 'text-amber-500',
    sparkColor: '#f59e0b',
    accentRing: 'ring-amber-500/10',
  },
  {
    key: 'active',
    label: 'Active',
    subtitle: 'Perlu dikerjakan',
    icon: IconBolt,
    iconBg: 'bg-blue-50 dark:bg-blue-500/10',
    iconColor: 'text-blue-500',
    sparkColor: '#3b82f6',
    accentRing: 'ring-blue-500/10',
  },
]

/* ── Section Header ────────────────────────────────── */
function SectionHeader({ title, description }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{title}</h3>
      {description && <p className="text-[13px] text-secondary-400 dark:text-secondary-500 mt-0.5">{description}</p>}
    </div>
  )
}

/* ── Soft Divider ──────────────────────────────────── */
function Divider() {
  return <div className="border-t border-glass-border-light dark:border-glass-border-dark" />
}

/* ── Main ──────────────────────────────────────────── */
export default function Home() {
  const { tasks, restoreTasks } = useTasks()
  const { files, restoreFiles } = useFiles()
  const importRef = useRef(null)
  const [backupStatus, setBackupStatus] = useState(null)

  const activeTasks = tasks.filter(t => !t.completed).length
  const doneTasks = tasks.filter(t => t.completed).length
  const percent = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0

  /* Fake sparkline data seeded from real counts (deterministic, purely visual) */
  const sparkData = useMemo(() => {
    const seed = (base) => {
      const pts = []
      let v = Math.max(base - 3, 0)
      for (let i = 0; i < 7; i++) {
        v = Math.max(0, v + Math.round((Math.sin(i * 1.3 + base) * 2)))
        pts.push(v)
      }
      pts.push(base) // end at current value
      return pts
    }
    return {
      total: seed(tasks.length),
      done: seed(doneTasks),
      files: seed(files.length),
      active: seed(activeTasks),
    }
  }, [tasks.length, doneTasks, files.length, activeTasks])

  const statValues = {
    total: { value: tasks.length, trend: 0, trendLabel: ' total' },
    done:  { value: doneTasks,    trend: doneTasks, trendLabel: ' done' },
    files: { value: files.length, trend: 0, trendLabel: ' files' },
    active:{ value: activeTasks,  trend: activeTasks > 0 ? activeTasks : 0, trendLabel: ' aktif' },
  }

  function handleExport() {
    const data = { tasks, files, exportedAt: new Date().toISOString(), version: 1 }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `myapp-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setBackupStatus('exported')
    setTimeout(() => setBackupStatus(null), 2500)
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (Array.isArray(data.tasks) && Array.isArray(data.files)) {
          restoreTasks(data.tasks)
          restoreFiles(data.files)
          setBackupStatus('imported')
        } else {
          setBackupStatus('error')
        }
      } catch {
        setBackupStatus('error')
      }
      setTimeout(() => setBackupStatus(null), 2500)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="w-full space-y-8">

      {/* ───── Hero Welcome — Notion-style clean ───── */}
      <div className="space-y-1">
        <h2 className="ds-display text-secondary-900 dark:text-secondary-100">
          Selamat datang kembali
        </h2>
        <p className="text-secondary-400 dark:text-secondary-500 text-sm">
          Berikut ringkasan aktivitas kamu hari ini.
        </p>
      </div>

      {/* ───── Stat Cards — colored icons + sparkline + trend ───── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CONFIG.map(({ key, label, subtitle, icon: Icon, iconBg, iconColor, sparkColor, accentRing }, i) => {
          const { value } = statValues[key]
          return (
            <div
              key={key}
              className="group rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] p-4 [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] hover:shadow-md hover:dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:border-black/[0.1] dark:hover:border-white/[0.12] hover:scale-[1.02] active:scale-[0.98] transition-[box-shadow,border-color,transform] duration-200 ease-out animate-stagger-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              {/* Icon + label row */}
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 rounded-lg ${iconBg} ring-1 ${accentRing} flex items-center justify-center`}>
                  <Icon className={`w-[18px] h-[18px] ${iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-secondary-400 dark:text-secondary-500 uppercase tracking-wider font-medium leading-none">{label}</p>
                  <p className="text-[10px] text-secondary-300 dark:text-secondary-600 mt-0.5 truncate">{subtitle}</p>
                </div>
              </div>

              {/* Value + sparkline row */}
              <div className="flex items-end justify-between">
                <p className="text-2xl font-semibold text-secondary-900 dark:text-secondary-100 tabular-nums tracking-tight leading-none">
                  {value}
                </p>
                <Sparkline data={sparkData[key]} color={sparkColor} width={64} height={24} />
              </div>
            </div>
          )
        })}
      </div>

      {/* ───── Progress Overview ───── */}
      {tasks.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_3px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.6)] dark:[box-shadow:0_2px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-medium text-secondary-900 dark:text-secondary-100">Progress Keseluruhan</h3>
              <p className="text-[12px] text-secondary-400 dark:text-secondary-500 mt-0.5">{doneTasks} dari {tasks.length} task selesai</p>
            </div>
            <span className="text-lg font-bold text-primary-600 dark:text-primary-400 tabular-nums">{percent}%</span>
          </div>

          {/* Progress bar */}
          <div className="h-2.5 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${percent}%`,
                background: percent === 100
                  ? 'linear-gradient(90deg, #10b981, #34d399)'
                  : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
              }}
            />
          </div>

          {/* Mini stat row */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-[11px] text-secondary-500 dark:text-secondary-400 font-medium">{activeTasks} Aktif</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] text-secondary-500 dark:text-secondary-400 font-medium">{doneTasks} Selesai</span>
            </div>
            {percent === 100 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <IconSparkles className="w-3 h-3" />
                Semua selesai!
              </span>
            )}
          </div>
        </div>
      )}

      <Divider />

      {/* ───── Activity + Quick Actions ───── */}
      <div className="space-y-4">
        <SectionHeader
          title="Activity & Actions"
          description="Aktivitas terkini dan aksi cepat."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent Activity — wider */}
          <Card variant="default" padding="md" className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-[13px] font-medium text-secondary-900 dark:text-secondary-100">Recent Activity</h4>
              {tasks.length > 5 && (
                <a href="/schedule" className="text-[13px] text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">
                  View all
                </a>
              )}
            </div>

            {tasks.length > 0 ? (
              <div className="space-y-0.5">
                {tasks.slice(0, 5).map((task, i) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 px-2.5 py-2 -mx-2.5 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors duration-150 animate-stagger-up"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    {/* Status dot */}
                    <div className={`w-2 h-2 rounded-full shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500'
                        : 'bg-secondary-300 dark:bg-secondary-600'
                    }`} />

                    <p className={`text-[13px] flex-1 truncate ${
                      task.completed
                        ? 'line-through text-secondary-400 dark:text-secondary-500'
                        : 'text-secondary-700 dark:text-secondary-300'
                    }`}>
                      {task.title}
                    </p>

                    <Badge variant={task.completed ? 'success' : 'default'}>
                      {task.completed ? 'Done' : 'Active'}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                illustration="activity"
                title="Belum ada aktivitas"
                description="Buat task pertamamu di halaman Schedule untuk melihat aktivitas di sini."
                actionLabel="Buat Task"
                onAction={() => window.location.href = '/schedule'}
                className="!py-6"
              />
            )}
          </Card>

          {/* Quick Actions */}
          <Card variant="default" padding="md" className="lg:col-span-1">
            <h4 className="text-[13px] font-medium text-secondary-900 dark:text-secondary-100 mb-4">Quick Actions</h4>
            <div className="space-y-2">
              {[
                { label: 'New Task', desc: 'Buat task baru', href: '/schedule', icon: IconCalendar, color: 'text-secondary-500' },
                { label: 'New File', desc: 'Mulai coding', href: '/files', icon: IconFolder, color: 'text-secondary-500' },
              ].map(({ label, desc, href, icon: Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  className="group flex items-center gap-3 w-full px-3 py-3 rounded-xl bg-white dark:bg-[#141416] border border-black/[0.06] dark:border-white/[0.08] [box-shadow:0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.5)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.03)] hover:shadow-md hover:dark:shadow-[0_4px_12px_rgba(0,0,0,0.35)] hover:border-black/[0.1] dark:hover:border-white/[0.12] hover:scale-[1.01] active:scale-[0.98] transition-[box-shadow,border-color,transform] duration-200 ease-out"
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-secondary-800 dark:text-secondary-200">{label}</p>
                    <p className="text-[11px] text-secondary-400 dark:text-secondary-500">{desc}</p>
                  </div>
                  <IconArrowRight className="w-3.5 h-3.5 text-secondary-300 dark:text-secondary-600 group-hover:text-secondary-500 dark:group-hover:text-secondary-400 transition-colors duration-150" />
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Divider />

      {/* ───── Backup & Restore ───── */}
      <div className="space-y-4">
        <SectionHeader
          title="Backup & Restore"
          description="Export atau import data kamu."
        />

        <Card variant="default" padding="md">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={handleExport}>
                <IconDownload className="w-3.5 h-3.5" />
                Export Backup
              </Button>
              <Button variant="secondary" onClick={() => importRef.current?.click()}>
                <IconUpload className="w-3.5 h-3.5" />
                Import Backup
              </Button>
              <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            </div>

            {backupStatus && (
              <div className="animate-scale-in">
                <Badge variant={
                  backupStatus === 'exported' ? 'primary' :
                  backupStatus === 'imported' ? 'success' : 'danger'
                }>
                  {backupStatus === 'exported' && 'Backup berhasil di-export!'}
                  {backupStatus === 'imported' && 'Data berhasil di-import!'}
                  {backupStatus === 'error' && 'File tidak valid.'}
                </Badge>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
