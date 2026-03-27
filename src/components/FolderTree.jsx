import { useState, useRef, useEffect } from 'react'
import { IconFolder, IconFolderOpen, IconFolderPlus, IconChevronRight, IconEdit, IconTrash, IconClose, IconCheck, FileTypeIcon, IconPlus } from './Icons'
import { getSuggestions } from '../utils/unityTemplates'

/* ── Inline rename input ── */
function InlineInput({ value, onConfirm, onCancel, placeholder }) {
  const [text, setText] = useState(value)
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [])

  function handleSubmit(e) {
    e?.preventDefault()
    if (text.trim()) onConfirm(text.trim())
    else onCancel()
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 min-w-0">
      <input
        ref={ref}
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={handleSubmit}
        onKeyDown={e => { if (e.key === 'Escape') onCancel() }}
        maxLength={60}
        placeholder={placeholder}
        className="w-full bg-white dark:bg-[#1a1a1e] border border-primary-500/40 rounded px-1.5 py-0.5 text-[12px] text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-1 focus:ring-primary-500/30"
      />
    </form>
  )
}

/* ── Single folder node (recursive) ── */
function FolderNode({
  node,
  depth = 0,
  files,
  activeFileId,
  activeFolderId,
  onToggle,
  onSelectFolder,
  onSelectFile,
  onAddFolder,
  onRenameFolder,
  onDeleteFolder,
  onDeleteFile,
  onMoveFile,
  onAddFileInFolder,
}) {
  const [renaming, setRenaming] = useState(false)
  const [adding, setAdding] = useState(false)
  const [addingFile, setAddingFile] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const isRoot = node.id === 'root'
  const isActive = node.id === activeFolderId
  const folderFiles = (node.fileIds || [])
    .map(fid => files.find(f => f.id === fid))
    .filter(Boolean)
  const hasChildren = (node.children?.length > 0) || (folderFiles.length > 0)
  const indent = depth * 16

  function handleRename(newName) {
    if (newName !== node.name) onRenameFolder(node.id, newName)
    setRenaming(false)
  }

  function handleAddFolder(name) {
    onAddFolder(node.id, name)
    setAdding(false)
  }

  function handleAddFile(name) {
    onAddFileInFolder(node.id, name.trim())
    setAddingFile(false)
  }

  /* ── Drop zone handlers ── */
  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOver(true)
  }
  function handleDragLeave() {
    setDragOver(false)
  }
  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const fileId = e.dataTransfer.getData('text/file-id')
    if (fileId) onMoveFile(fileId, node.id)
  }

  return (
    <div>
      {/* ── Folder row ── */}
      <div
        className={`group flex items-center gap-1 pr-2 cursor-pointer transition-all duration-150 ${
          dragOver
            ? 'bg-primary-500/[0.15] dark:bg-primary-500/[0.12] ring-1 ring-inset ring-primary-500/30'
            : isActive
              ? 'bg-primary-500/[0.08] dark:bg-primary-500/[0.06]'
              : 'hover:bg-secondary-500/[0.04] dark:hover:bg-secondary-300/[0.04]'
        }`}
        style={{ paddingLeft: `${8 + indent}px` }}
        onClick={() => {
          onToggle(node.id)
          onSelectFolder(node.id)
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Chevron */}
        <span className={`shrink-0 transition-transform duration-150 ${node.expanded ? 'rotate-90' : ''} ${hasChildren ? 'opacity-100' : 'opacity-30'}`}>
          <IconChevronRight className="w-3 h-3 text-secondary-400 dark:text-secondary-500" />
        </span>

        {/* Folder icon */}
        {node.expanded ? (
          <IconFolderOpen className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" />
        ) : (
          <IconFolder className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" />
        )}

        {/* Name or rename input */}
        {renaming ? (
          <InlineInput
            value={node.name}
            onConfirm={handleRename}
            onCancel={() => setRenaming(false)}
          />
        ) : (
          <span className={`flex-1 min-w-0 truncate py-1.5 text-[12px] font-medium ${
            isActive
              ? 'text-secondary-900 dark:text-secondary-100'
              : 'text-secondary-700 dark:text-secondary-300'
          }`}>
            {node.name}
          </span>
        )}

        {/* File count badge */}
        {!renaming && folderFiles.length > 0 && (
          <span className="text-[9px] text-secondary-400 dark:text-secondary-500 bg-secondary-100 dark:bg-secondary-800 px-1 rounded tabular-nums mr-0.5">
            {folderFiles.length}
          </span>
        )}

        {/* Actions (on hover) */}
        {!renaming && (
          <div className="flex items-center gap-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
            {/* Add file in this folder */}
            <button
              onClick={e => { e.stopPropagation(); setAddingFile(true); if (!node.expanded) onToggle(node.id) }}
              className="p-1 rounded text-secondary-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors duration-150"
              title="Tambah file di sini"
            >
              <IconPlus className="w-3 h-3" />
            </button>
            <button
              onClick={e => { e.stopPropagation(); setAdding(true); if (!node.expanded) onToggle(node.id) }}
              className="p-1 rounded text-secondary-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-colors duration-150"
              title="Tambah subfolder"
            >
              <IconFolderPlus className="w-3 h-3" />
            </button>
            {!isRoot && (
              <>
                <button
                  onClick={e => { e.stopPropagation(); setRenaming(true) }}
                  className="p-1 rounded text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors duration-150"
                  title="Rename folder"
                >
                  <IconEdit className="w-3 h-3" />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); onDeleteFolder(node.id) }}
                  className="p-1 rounded text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors duration-150"
                  title="Hapus folder"
                >
                  <IconTrash className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Expanded children ── */}
      {node.expanded && (
        <div>
          {/* New folder input */}
          {adding && (
            <div className="flex items-center gap-1 py-1" style={{ paddingLeft: `${24 + indent}px` }}>
              <IconFolder className="w-3.5 h-3.5 shrink-0 text-amber-400/60" />
              <InlineInput
                value="New Folder"
                onConfirm={handleAddFolder}
                onCancel={() => setAdding(false)}
              />
            </div>
          )}

          {/* New file inline input + suggestions */}
          {addingFile && (
            <div style={{ paddingLeft: `${28 + indent}px` }}>
              {/* Suggestion chips */}
              {getSuggestions(node.name).length > 0 && (
                <div className="flex flex-wrap gap-1 py-1.5 pr-2">
                  {getSuggestions(node.name).map(name => (
                    <button
                      key={name}
                      onClick={() => { onAddFileInFolder(node.id, name); setAddingFile(false) }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-md bg-primary-500/[0.08] dark:bg-primary-500/[0.12] text-primary-600 dark:text-primary-400 border border-primary-500/20 hover:bg-primary-500/[0.16] dark:hover:bg-primary-500/[0.22] transition-colors duration-150"
                    >
                      <FileTypeIcon filename={name} className="w-3 h-3" />
                      {name}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-1.5 py-1 pr-2">
                <span className="w-3.5 h-3.5 shrink-0 text-emerald-400/60 flex items-center justify-center">
                  <IconPlus className="w-2.5 h-2.5" />
                </span>
                <InlineInput
                  value="NewScript.cs"
                  placeholder="filename.cs"
                  onConfirm={handleAddFile}
                  onCancel={() => setAddingFile(false)}
                />
              </div>
            </div>
          )}

          {/* Sub-folders */}
          {(node.children || []).map(child => (
            <FolderNode
              key={child.id}
              node={child}
              depth={depth + 1}
              files={files}
              activeFileId={activeFileId}
              activeFolderId={activeFolderId}
              onToggle={onToggle}
              onSelectFolder={onSelectFolder}
              onSelectFile={onSelectFile}
              onAddFolder={onAddFolder}
              onRenameFolder={onRenameFolder}
              onDeleteFolder={onDeleteFolder}
              onDeleteFile={onDeleteFile}
              onMoveFile={onMoveFile}
              onAddFileInFolder={onAddFileInFolder}
            />
          ))}

          {/* Files inside this folder */}
          {folderFiles.map(file => {
            const isFileActive = file.id === activeFileId
            return (
              <FileRow
                key={file.id}
                file={file}
                isActive={isFileActive}
                indent={indent}
                folderId={node.id}
                onSelectFile={onSelectFile}
                onDeleteFile={onDeleteFile}
              />
            )
          })}

          {/* Empty folder state with CTA */}
          {folderFiles.length === 0 && (node.children || []).length === 0 && !adding && !addingFile && (
            <div
              className="py-3 flex flex-col items-start gap-1.5"
              style={{ paddingLeft: `${28 + indent}px` }}
            >
              <span className="text-[11px] text-secondary-400 dark:text-secondary-500">
                Folder ini kosong
              </span>
              <button
                onClick={() => { setAddingFile(true); if (!node.expanded) onToggle(node.id) }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-primary-500/[0.08] dark:bg-primary-500/[0.12] text-primary-600 dark:text-primary-400 border border-primary-500/20 hover:bg-primary-500/[0.16] dark:hover:bg-primary-500/[0.22] transition-colors duration-150"
              >
                <IconPlus className="w-3 h-3" />
                Tambah Script
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ── Draggable file row ── */
function FileRow({ file, isActive, indent, folderId, onSelectFile, onDeleteFile }) {
  function handleDragStart(e) {
    e.dataTransfer.setData('text/file-id', file.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className={`group/file flex items-center gap-2 pr-2 py-1 cursor-pointer transition-all duration-150 ${
        isActive
          ? 'bg-primary-500/[0.08] dark:bg-primary-500/[0.06] text-secondary-900 dark:text-secondary-100'
          : 'hover:bg-secondary-500/[0.04] dark:hover:bg-secondary-300/[0.04] text-secondary-600 dark:text-secondary-300'
      }`}
      style={{ paddingLeft: `${28 + indent}px` }}
      onClick={() => onSelectFile(file.id)}
    >
      <FileTypeIcon filename={file.name} className="w-3.5 h-3.5 shrink-0" />
      <span className={`flex-1 min-w-0 truncate text-[12px] ${isActive ? 'font-semibold' : ''}`}>
        {file.name}
      </span>
      <button
        onClick={e => { e.stopPropagation(); onDeleteFile(folderId, file.id) }}
        className="p-0.5 rounded text-secondary-300 dark:text-secondary-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 opacity-0 group-hover/file:opacity-100 transition-all duration-150"
        title="Hapus file"
      >
        <IconTrash className="w-2.5 h-2.5" />
      </button>
    </div>
  )
}

/* ── Exported tree view ── */
export default function FolderTree({
  tree,
  files,
  activeFileId,
  activeFolderId,
  onToggle,
  onSelectFolder,
  onSelectFile,
  onAddFolder,
  onRenameFolder,
  onDeleteFolder,
  onDeleteFile,
  onMoveFile,
  onAddFileInFolder,
}) {
  return (
    <div className="py-1 select-none">
      <FolderNode
        node={tree}
        depth={0}
        files={files}
        activeFileId={activeFileId}
        activeFolderId={activeFolderId}
        onToggle={onToggle}
        onSelectFolder={onSelectFolder}
        onSelectFile={onSelectFile}
        onAddFolder={onAddFolder}
        onRenameFolder={onRenameFolder}
        onDeleteFolder={onDeleteFolder}
        onDeleteFile={onDeleteFile}
        onMoveFile={onMoveFile}
        onAddFileInFolder={onAddFileInFolder}
      />
    </div>
  )
}
