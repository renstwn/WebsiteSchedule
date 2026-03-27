import { useReducer, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'myapp_folders'

/* ── Default folder tree (Unity / C# Game Dev) ── */
const DEFAULT_TREE = {
  id: 'root',
  name: 'Scripts',
  expanded: true,
  children: [
    { id: 'folder-player', name: 'Player', expanded: false, children: [], fileIds: [] },
    { id: 'folder-enemy', name: 'Enemy', expanded: false, children: [], fileIds: [] },
    { id: 'folder-system', name: 'System', expanded: false, children: [], fileIds: [] },
    { id: 'folder-ui', name: 'UI', expanded: false, children: [], fileIds: [] },
    { id: 'folder-utils', name: 'Utils', expanded: false, children: [], fileIds: [] },
  ],
  fileIds: [],
}

function loadTree() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.id) return parsed
    }
  } catch { /* ignore */ }
  return DEFAULT_TREE
}

function saveTree(tree) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tree))
}

/* ── Deep tree helpers ── */

function findNode(node, id) {
  if (node.id === id) return node
  for (const child of (node.children || [])) {
    const found = findNode(child, id)
    if (found) return found
  }
  return null
}

function mapTree(node, id, fn) {
  if (node.id === id) return fn(node)
  return {
    ...node,
    children: (node.children || []).map(child => mapTree(child, id, fn)),
  }
}

function filterTree(node, id) {
  return {
    ...node,
    children: (node.children || [])
      .filter(child => child.id !== id)
      .map(child => filterTree(child, id)),
  }
}

function collectAllFileIds(node) {
  let ids = [...(node.fileIds || [])]
  for (const child of (node.children || [])) {
    ids = ids.concat(collectAllFileIds(child))
  }
  return ids
}

function flattenFolders(node, depth = 0) {
  const result = [{ id: node.id, name: node.name, depth }]
  for (const child of (node.children || [])) {
    result.push(...flattenFolders(child, depth + 1))
  }
  return result
}

/* ── Reducer ── */

function folderReducer(state, action) {
  switch (action.type) {
    case 'ADD_FOLDER': {
      const { parentId, name } = action.payload
      const newFolder = {
        id: crypto.randomUUID(),
        name: name.trim(),
        expanded: false,
        children: [],
        fileIds: [],
      }
      return mapTree(state, parentId, node => ({
        ...node,
        expanded: true,
        children: [...(node.children || []), newFolder],
      }))
    }

    case 'RENAME_FOLDER': {
      const { id, name } = action.payload
      return mapTree(state, id, node => ({ ...node, name: name.trim() }))
    }

    case 'DELETE_FOLDER': {
      const { id } = action.payload
      if (id === 'root') return state
      return filterTree(state, id)
    }

    case 'TOGGLE_EXPAND': {
      const { id } = action.payload
      return mapTree(state, id, node => ({ ...node, expanded: !node.expanded }))
    }

    case 'ADD_FILE_TO_FOLDER': {
      const { folderId, fileId } = action.payload
      return mapTree(state, folderId, node => ({
        ...node,
        fileIds: [...(node.fileIds || []), fileId],
      }))
    }

    case 'REMOVE_FILE_FROM_FOLDER': {
      const { folderId, fileId } = action.payload
      return mapTree(state, folderId, node => ({
        ...node,
        fileIds: (node.fileIds || []).filter(id => id !== fileId),
      }))
    }

    case 'REMOVE_FILE_EVERYWHERE': {
      const { fileId } = action.payload
      function strip(node) {
        return {
          ...node,
          fileIds: (node.fileIds || []).filter(id => id !== fileId),
          children: (node.children || []).map(strip),
        }
      }
      return strip(state)
    }

    case 'MOVE_FILE': {
      const { fileId, targetFolderId } = action.payload
      // Remove from everywhere first, then add to target
      function stripFile(node) {
        return {
          ...node,
          fileIds: (node.fileIds || []).filter(id => id !== fileId),
          children: (node.children || []).map(stripFile),
        }
      }
      const cleaned = stripFile(state)
      return mapTree(cleaned, targetFolderId, node => ({
        ...node,
        expanded: true,
        fileIds: [...(node.fileIds || []), fileId],
      }))
    }

    case 'RESTORE':
      return action.payload && action.payload.id ? action.payload : state

    default:
      return state
  }
}

export default function useFolders() {
  const [tree, dispatch] = useReducer(folderReducer, null, loadTree)

  useEffect(() => {
    saveTree(tree)
  }, [tree])

  const addFolder = useCallback((parentId, name) =>
    dispatch({ type: 'ADD_FOLDER', payload: { parentId, name } }), [])

  const renameFolder = useCallback((id, name) =>
    dispatch({ type: 'RENAME_FOLDER', payload: { id, name } }), [])

  const deleteFolder = useCallback((id) =>
    dispatch({ type: 'DELETE_FOLDER', payload: { id } }), [])

  const toggleExpand = useCallback((id) =>
    dispatch({ type: 'TOGGLE_EXPAND', payload: { id } }), [])

  const addFileToFolder = useCallback((folderId, fileId) =>
    dispatch({ type: 'ADD_FILE_TO_FOLDER', payload: { folderId, fileId } }), [])

  const removeFileFromFolder = useCallback((folderId, fileId) =>
    dispatch({ type: 'REMOVE_FILE_FROM_FOLDER', payload: { folderId, fileId } }), [])

  const removeFileEverywhere = useCallback((fileId) =>
    dispatch({ type: 'REMOVE_FILE_EVERYWHERE', payload: { fileId } }), [])

  const moveFile = useCallback((fileId, targetFolderId) =>
    dispatch({ type: 'MOVE_FILE', payload: { fileId, targetFolderId } }), [])

  const restoreFolders = useCallback((data) =>
    dispatch({ type: 'RESTORE', payload: data }), [])

  const getFilesInFolder = useCallback((folderId) => {
    const node = findNode(tree, folderId)
    return node ? (node.fileIds || []) : []
  }, [tree])

  const getAllFileIds = useCallback(() => collectAllFileIds(tree), [tree])

  const getFolderList = useCallback(() => flattenFolders(tree), [tree])

  return {
    tree,
    addFolder,
    renameFolder,
    deleteFolder,
    toggleExpand,
    addFileToFolder,
    removeFileFromFolder,
    removeFileEverywhere,
    moveFile,
    restoreFolders,
    getFilesInFolder,
    getAllFileIds,
    getFolderList,
    findNode: (id) => findNode(tree, id),
  }
}
