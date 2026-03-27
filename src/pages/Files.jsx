import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import useFiles from '../hooks/useFiles'
import useFolders from '../hooks/useFolders'
import FolderTree from '../components/FolderTree'
import FileEditor from '../components/FileEditor'
import EmptyState from '../components/EmptyState'
import { IconPlus, IconFile, IconChevronLeft, IconChevronRight, IconFolder, IconFolderPlus } from '../components/Icons'
import { generateTemplate } from '../utils/unityTemplates'

export default function Files() {
  const { files, addFile, updateFile, deleteFile } = useFiles()
  const {
    tree, addFolder, renameFolder, deleteFolder, toggleExpand,
    addFileToFolder, removeFileEverywhere, moveFile,
    findNode: findFolderNode,
  } = useFolders()

  const [activeFileId, setActiveFileId] = useState(null)
  const [activeFolderId, setActiveFolderId] = useState('folder-player')
  const [showSidebar, setShowSidebar] = useState(true)
  const [activeTab, setActiveTab] = useState('Player')
  const [sidebarWidth, setSidebarWidth] = useState(256)
  const isResizing = useRef(false)

  /* ── Breadcrumb path builder ── */
  const breadcrumb = useMemo(() => {
    const crumbs = []
    function walk(node, path) {
      const current = [...path, { id: node.id, name: node.name }]
      if (node.id === activeFolderId) {
        crumbs.push(...current)
        return true
      }
      for (const child of (node.children || [])) {
        if (walk(child, current)) return true
      }
      return false
    }
    walk(tree, [])
    // Append active file name at the end
    const af = files.find(f => f.id === activeFileId)
    if (af) crumbs.push({ id: '__file__', name: af.name })
    return crumbs
  }, [tree, activeFolderId, activeFileId, files])

  /* ── Filter tabs config ── */
  const TABS = useMemo(() => {
    const categories = ['All', 'Player', 'Enemy', 'System', 'UI']
    function countFiles(node) {
      let c = (node.fileIds || []).length
      for (const child of (node.children || [])) c += countFiles(child)
      return c
    }
    return categories.map(name => {
      if (name === 'All') return { name, count: files.length }
      const node = (tree.children || []).find(c => c.name.toLowerCase() === name.toLowerCase())
      return { name, count: node ? countFiles(node) : 0 }
    })
  }, [tree, files])

  function handleTabClick(tabName) {
    setActiveTab(tabName)
    if (tabName === 'All') {
      setActiveFolderId('root')
      return
    }
    const node = (tree.children || []).find(c => c.name.toLowerCase() === tabName.toLowerCase())
    if (node) {
      setActiveFolderId(node.id)
      if (!node.expanded) toggleExpand(node.id)
    }
  }

  const activeFile = files.find(f => f.id === activeFileId) || null

  function handleNewFile() {
    handleAddFileInFolder(activeFolderId, `NewScript${files.length + 1}.cs`)
  }

  function handleNewFolder() {
    addFolder(activeFolderId, 'New Folder')
  }

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    function onKeyDown(e) {
      // Ctrl+N → New File
      if (e.ctrlKey && !e.shiftKey && e.key === 'n') {
        e.preventDefault()
        handleNewFile()
      }
      // Ctrl+Shift+N → New Folder
      if (e.ctrlKey && e.shiftKey && e.key === 'N') {
        e.preventDefault()
        handleNewFolder()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  /* ── Resizable sidebar drag ── */
  function handleResizeStart(e) {
    e.preventDefault()
    isResizing.current = true
    const startX = e.clientX
    const startW = sidebarWidth
    function onMove(ev) {
      if (!isResizing.current) return
      const newW = Math.min(Math.max(startW + ev.clientX - startX, 200), 400)
      setSidebarWidth(newW)
    }
    function onUp() {
      isResizing.current = false
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  function handleAddFileInFolder(folderId, fileName) {
    const ext = fileName.includes('.') ? '.' + fileName.split('.').pop() : '.cs'
    const baseName = fileName.replace(/\.[^.]+$/, '') || 'NewScript'
    const name = fileName.includes('.') ? fileName : `${baseName}.cs`
    const isCS = ext === '.cs'
    const content = isCS
      ? generateTemplate(name)
      : `// ${name}\n`
    const fileId = addFile(name, content)
    addFileToFolder(folderId, fileId)
    setActiveFileId(fileId)
  }

  function handleMoveFile(fileId, targetFolderId) {
    moveFile(fileId, targetFolderId)
  }

  function handleDeleteFile(folderId, fileId) {
    deleteFile(fileId)
    removeFileEverywhere(fileId)
    if (activeFileId === fileId) setActiveFileId(null)
  }

  function handleSelectFile(id) {
    setActiveFileId(id)
    if (window.innerWidth < 768) setShowSidebar(false)
  }

  function handleCloseFile() {
    setActiveFileId(null)
  }

  return (
    <div className="-m-4 sm:-m-6 lg:-m-8 flex flex-col rounded-2xl overflow-hidden border border-black/[0.06] dark:border-white/[0.06] [box-shadow:0_2px_12px_rgba(0,0,0,0.06)] dark:[box-shadow:0_2px_20px_rgba(0,0,0,0.4)]" style={{ height: 'calc(100vh - 3.5rem)' }}>
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-black/[0.06] dark:border-white/[0.06] bg-white dark:bg-[#111115] shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSidebar(s => !s)}
            className="md:hidden p-1.5 rounded-md text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
          >
            {showSidebar ? <IconChevronLeft className="w-4 h-4" /> : <IconFile className="w-4 h-4" />}
          </button>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-0.5 min-w-0 overflow-hidden">
            {breadcrumb.map((crumb, i) => (
              <span key={crumb.id} className="flex items-center gap-0.5 min-w-0">
                {i > 0 && <IconChevronRight className="w-3 h-3 shrink-0 text-secondary-300 dark:text-secondary-600" />}
                {crumb.id === '__file__' ? (
                  <span className="text-[12px] font-semibold text-secondary-900 dark:text-secondary-100 truncate">{crumb.name}</span>
                ) : (
                  <button
                    onClick={() => { setActiveFolderId(crumb.id); if (crumb.id !== 'root') toggleExpand(crumb.id) }}
                    className={`text-[12px] truncate transition-colors duration-150 ${
                      i === breadcrumb.length - 1 && !activeFileId
                        ? 'font-semibold text-secondary-900 dark:text-secondary-100'
                        : 'font-medium text-secondary-400 dark:text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300'
                    }`}
                  >
                    {crumb.name}
                  </button>
                )}
              </span>
            ))}
          </nav>

          <span className="text-[11px] text-secondary-400 bg-secondary-100 dark:bg-secondary-800 px-1.5 py-0.5 rounded-md font-medium tabular-nums">{files.length}</span>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleNewFolder}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-secondary-500 dark:text-secondary-400 text-[12px] font-medium rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 border border-black/[0.06] dark:border-white/[0.08] transition-all duration-150"
            title="Folder Baru (Ctrl+Shift+N)"
          >
            <IconFolderPlus className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Folder</span>
          </button>
          <button
            onClick={handleNewFile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-[13px] font-medium rounded-xl hover:bg-primary-700 shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/30 transition-all duration-150"
            title="New Script (Ctrl+N)"
          >
            <IconPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Script</span>
          </button>
        </div>
      </div>

      {/* Split panel */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar — Folder Tree */}
        <aside
          className={`
            bg-[#f8f8fa] dark:bg-[#0e0e12] flex flex-col shrink-0 transition-[width] duration-200 ease-out
            ${showSidebar ? '' : 'w-0 overflow-hidden'}
            ${showSidebar ? 'absolute inset-y-0 left-0 z-10 md:static md:z-auto shadow-lg md:shadow-none' : ''}
          `}
          style={showSidebar ? { width: `${sidebarWidth}px` } : undefined}
        >
          <div className="px-3 py-2 border-b border-black/[0.04] dark:border-white/[0.04] flex items-center justify-between">
            <p className="text-[10px] font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wider">Folders</p>
            <span className="text-[9px] text-secondary-400 dark:text-secondary-500 bg-secondary-100 dark:bg-secondary-800 px-1.5 py-0.5 rounded font-medium">
              Unity C#
            </span>
          </div>

          {/* ── Game Dev Filter Tabs ── */}
          <div className="flex items-center gap-1 px-2 py-1.5 border-b border-black/[0.04] dark:border-white/[0.04] overflow-x-auto scrollbar-none">
            {TABS.map(tab => (
              <button
                key={tab.name}
                onClick={() => handleTabClick(tab.name)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap transition-all duration-150 ${
                  activeTab === tab.name
                    ? 'bg-primary-500/[0.12] dark:bg-primary-500/[0.15] text-primary-600 dark:text-primary-400'
                    : 'text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800'
                }`}
              >
                {tab.name}
                <span className={`text-[9px] px-1 py-px rounded-md tabular-nums ${
                  activeTab === tab.name
                    ? 'bg-primary-500/20 text-primary-600 dark:text-primary-400'
                    : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-400 dark:text-secondary-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            <FolderTree
              tree={tree}
              files={files}
              activeFileId={activeFileId}
              activeFolderId={activeFolderId}
              onToggle={toggleExpand}
              onSelectFolder={setActiveFolderId}
              onSelectFile={handleSelectFile}
              onAddFolder={addFolder}
              onRenameFolder={renameFolder}
              onDeleteFolder={deleteFolder}
              onDeleteFile={handleDeleteFile}
              onMoveFile={handleMoveFile}
              onAddFileInFolder={handleAddFileInFolder}
            />
          </div>
        </aside>

        {/* ── Draggable Divider ── */}
        {showSidebar && (
          <div
            onMouseDown={handleResizeStart}
            className="hidden md:flex w-[5px] shrink-0 cursor-col-resize items-center justify-center group/divider relative z-10"
          >
            {/* Visible line */}
            <div className="w-px h-full bg-black/[0.06] dark:bg-white/[0.08] group-hover/divider:bg-primary-500/40 dark:group-hover/divider:bg-primary-400/30 transition-colors duration-150" />
            {/* Glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover/divider:opacity-100 transition-opacity duration-150 pointer-events-none bg-gradient-to-r from-transparent via-primary-500/[0.06] to-transparent" />
          </div>
        )}

        {/* Editor area */}
        <div className="flex-1 min-w-0">
          <FileEditor
            file={activeFile}
            onUpdate={updateFile}
            onClose={handleCloseFile}
          />
        </div>
      </div>
    </div>
  )
}
