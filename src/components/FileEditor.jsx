import { useState, useEffect, useRef, useMemo } from 'react'
import Editor from '@monaco-editor/react'
import CodePreview from './CodePreview'
import EmptyState from './EmptyState'
import { FileTypeIcon, IconClose } from './Icons'
import { useDarkMode } from '../hooks/useDarkMode'

/* ── Map file extension → Monaco language id ── */
const extToMonacoLang = {
  js: 'javascript', jsx: 'javascript', mjs: 'javascript',
  ts: 'typescript', tsx: 'typescript',
  py: 'python',
  css: 'css', scss: 'scss', less: 'less',
  html: 'html', htm: 'html',
  xml: 'xml', svg: 'xml',
  json: 'json',
  md: 'markdown',
  sh: 'shell', bash: 'shell', zsh: 'shell',
  sql: 'sql',
  java: 'java',
  cs: 'csharp',
  php: 'php',
  rb: 'ruby',
  go: 'go',
  rs: 'rust',
  cpp: 'cpp', c: 'c', h: 'c',
  yaml: 'yaml', yml: 'yaml',
  toml: 'ini',
  env: 'ini',
  txt: 'plaintext',
}

function getMonacoLang(filename) {
  const ext = filename.includes('.') ? filename.split('.').pop().toLowerCase() : ''
  return extToMonacoLang[ext] || 'plaintext'
}

function fallbackContent(name) {
  const base = (name || 'NewScript').replace(/\.[^.]+$/, '')
  return `using UnityEngine;\n\npublic class ${base} : MonoBehaviour\n{\n    void Start()\n    {\n        \n    }\n\n    void Update()\n    {\n        \n    }\n}\n`
}

export default function FileEditor({ file, onUpdate, onClose }) {
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [saved, setSaved] = useState(false)
  const [mode, setMode] = useState('edit') // 'edit' | 'preview'
  const [cursorPos, setCursorPos] = useState({ ln: 1, col: 1 })
  const debounceRef = useRef(null)
  const editorRef = useRef(null)
  const { isDark } = useDarkMode()

  const monacoLang = useMemo(
    () => (file ? getMonacoLang(file.name) : 'plaintext'),
    [file?.name] // eslint-disable-line react-hooks/exhaustive-deps
  )

  // Sync when active file changes
  useEffect(() => {
    if (file) {
      setName(file.name)
      setContent(file.content || fallbackContent(file.name))
      setSaved(false)
      setMode('edit')
      setCursorPos({ ln: 1, col: 1 })
    }
  }, [file?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleEditorMount(editor) {
    editorRef.current = editor
    editor.onDidChangeCursorPosition((e) => {
      setCursorPos({ ln: e.position.lineNumber, col: e.position.column })
    })
  }

  // Auto-save content after 500ms idle typing
  useEffect(() => {
    if (!file) return
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onUpdate(file.id, { content })
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    }, 500)
    return () => clearTimeout(debounceRef.current)
  }, [content]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleRename(e) {
    e.preventDefault()
    if (!name.trim()) return
    onUpdate(file.id, { name: name.trim() })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#fafafa] dark:bg-[#0d0d11]">
        <EmptyState
          illustration="files"
          title="Tidak ada file terbuka"
          description="Pilih file dari sidebar atau buat file baru untuk mulai coding."
        />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#fafafa] dark:bg-[#0d0d11]">
      {/* ── Tab bar (VS Code style) ── */}
      <div className="flex items-center h-9 shrink-0 bg-white dark:bg-[#111115] border-b border-black/[0.06] dark:border-white/[0.06]">
        {/* Active tab */}
        <div className="relative flex items-center gap-2 px-3.5 py-2 bg-[#fafafa] dark:bg-[#0d0d11] border-r border-black/[0.06] dark:border-white/[0.06] min-w-0 max-w-[200px] animate-fade-in">
          {/* Active tab top accent — animated */}
          <span className="absolute top-0 left-0 right-0 h-[2px] bg-primary-500 animate-scale-in origin-left" />
          <FileTypeIcon filename={file.name} className="w-3.5 h-3.5 shrink-0" />
          <form onSubmit={handleRename} className="flex-1 min-w-0">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onBlur={handleRename}
              className="w-full bg-transparent text-[13px] font-medium text-secondary-800 dark:text-secondary-200 truncate focus:outline-none focus:text-secondary-900 dark:focus:text-secondary-100 transition-colors"
              aria-label="Nama file"
            />
          </form>
          <span className={`text-[10px] shrink-0 transition-opacity duration-200 ${saved ? 'text-emerald-500 opacity-100' : 'opacity-0'}`}>●</span>
          {onClose && (
            <button
              onClick={() => onClose(file.id)}
              className="p-0.5 rounded hover:bg-secondary-200/60 dark:hover:bg-secondary-700/40 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150 shrink-0"
              aria-label="Tutup tab"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Spacer (rest of tab bar) */}
        <div className="flex-1" />

        {/* Right-side controls */}
        <div className="flex items-center gap-2 px-3">
          {/* Category select */}
          <select
            value={file.category || ''}
            onChange={e => onUpdate(file.id, { category: e.target.value })}
            className="text-[11px] bg-white dark:bg-[#1a1a1e] border border-black/[0.06] dark:border-white/[0.08] rounded-md px-2 py-1 text-secondary-500 dark:text-secondary-400 focus:outline-none cursor-pointer transition-all duration-200 [box-shadow:0_1px_2px_rgba(0,0,0,0.04)] dark:[box-shadow:0_1px_4px_rgba(0,0,0,0.2)]"
          >
            <option value="">No Category</option>
            <option value="react">React</option>
            <option value="laravel">Laravel</option>
            <option value="node">Node.js</option>
            <option value="python">Python</option>
            <option value="html">HTML/CSS</option>
            <option value="other">Other</option>
          </select>

          {/* Edit / Preview toggle */}
          <div className="flex bg-secondary-100 dark:bg-[#1a1a1e] border border-black/[0.06] dark:border-white/[0.08] rounded-md p-0.5">
            <button
              onClick={() => setMode('edit')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all duration-150 ${
                mode === 'edit'
                  ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-100 shadow-sm'
                  : 'text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300'
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => setMode('preview')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all duration-150 ${
                mode === 'preview'
                  ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-100 shadow-sm'
                  : 'text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300'
              }`}
            >
              Preview
            </button>
          </div>
        </div>
      </div>

      {/* ── Editor area ── */}
      <div className="flex-1 min-h-0">
        {mode === 'edit' ? (
          <Editor
            height="100%"
            language={monacoLang}
            value={content}
            theme={isDark ? 'vs-dark' : 'light'}
            onChange={(val) => setContent(val ?? '')}
            onMount={handleEditorMount}
            options={{
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
              fontLigatures: true,
              lineHeight: 22,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
              padding: { top: 12, bottom: 12 },
              smoothScrolling: true,
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              renderLineHighlight: 'gutter',
              bracketPairColorization: { enabled: true },
              guides: { bracketPairs: true, indentation: true },
              scrollbar: {
                verticalScrollbarSize: 6,
                horizontalScrollbarSize: 6,
                verticalSliderSize: 6,
              },
            }}
            loading={
              <div className="flex items-center justify-center h-full bg-[#fafafa] dark:bg-[#1e1e1e]">
                <div className="flex items-center gap-2 text-secondary-400 dark:text-secondary-500 text-sm">
                  <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  Loading editor...
                </div>
              </div>
            }
          />
        ) : (
          <div className="h-full overflow-auto">
            <CodePreview code={content} filename={name} />
          </div>
        )}
      </div>

      {/* ── Status bar ── */}
      <div className="flex items-center justify-between h-7 shrink-0 grow-0 px-4 bg-[#f3f3f3] dark:bg-[#1a1a1e] border-t border-black/[0.06] dark:border-white/[0.06] text-[11px] text-secondary-500 dark:text-secondary-400 font-medium select-none">
        <span className="flex items-center gap-4">
          <span className="tabular-nums">Ln {cursorPos.ln}, Col {cursorPos.col}</span>
          <span className="tabular-nums">{content.split('\n').length} baris</span>
          <span className="tabular-nums">{content.length} karakter</span>
        </span>
        <span className="flex items-center gap-4">
          {saved && <span className="text-emerald-500 dark:text-emerald-400">Tersimpan</span>}
          {mode === 'preview' && <span className="text-amber-500 dark:text-amber-400">Preview</span>}
          <span>{monacoLang === 'csharp' ? 'C#' : monacoLang.charAt(0).toUpperCase() + monacoLang.slice(1)}</span>
          <span>UTF-8</span>
        </span>
      </div>
    </div>
  )
}
