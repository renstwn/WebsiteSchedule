import { useReducer, useEffect } from 'react'
import getFileCategory from '../utils/getFileCategory'
import { generateTemplate } from '../utils/unityTemplates'

const STORAGE_KEY = 'myapp_files'

function defaultContent(name) {
  const ext = (name || '').split('.').pop().toLowerCase()
  if (ext === 'cs') return generateTemplate(name)
  return `// ${name}\n`
}

function loadFiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const files = JSON.parse(raw)
    // Backfill empty content for existing files
    return files.map(f => ({
      ...f,
      content: f.content || defaultContent(f.name),
    }))
  } catch {
    return []
  }
}

function saveFiles(files) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(files))
}

function fileReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const name = action.payload.name.trim()
      const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : ''
      const content = action.payload.content
        || (ext === 'cs' ? generateTemplate(name) : `// ${name}\n`)
      const newFile = {
        id: action.payload.id,
        name,
        content,
        category: getFileCategory(name),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      return [newFile, ...state]
    }
    case 'UPDATE': {
      const { id, ...fields } = action.payload
      return state.map(f => {
        if (f.id !== id) return f
        const newName = fields.name?.trim() ?? f.name
        return {
          ...f,
          ...fields,
          name: newName,
          category: newName !== f.name ? getFileCategory(newName) : (f.category || getFileCategory(f.name)),
          updatedAt: Date.now(),
        }
      })
    }
    case 'DELETE':
      return state.filter(f => f.id !== action.payload)
    case 'RESTORE':
      return Array.isArray(action.payload) ? action.payload : state
    default:
      return state
  }
}

export default function useFiles() {
  const [files, dispatch] = useReducer(fileReducer, null, loadFiles)

  useEffect(() => {
    saveFiles(files)
  }, [files])

  const addFile = (name, content = '') => {
    const id = crypto.randomUUID()
    dispatch({ type: 'ADD', payload: { id, name, content } })
    return id
  }

  const updateFile = (id, fields) =>
    dispatch({ type: 'UPDATE', payload: { id, ...fields } })

  const deleteFile = (id) =>
    dispatch({ type: 'DELETE', payload: id })

  const restoreFiles = (data) =>
    dispatch({ type: 'RESTORE', payload: data })

  return { files, addFile, updateFile, deleteFile, restoreFiles }
}
