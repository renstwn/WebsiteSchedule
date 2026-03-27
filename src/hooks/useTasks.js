import { useReducer, useEffect } from 'react'

const STORAGE_KEY = 'myapp_tasks'

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

function taskReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const newTask = {
        id: crypto.randomUUID(),
        title: action.payload.title.trim(),
        description: action.payload.description.trim(),
        date: action.payload.date,
        completed: false,
        createdAt: Date.now(),
      }
      return [newTask, ...state]
    }
    case 'UPDATE': {
      const { id, ...fields } = action.payload
      return state.map(t =>
        t.id === id
          ? { ...t, title: fields.title.trim(), description: fields.description.trim(), date: fields.date }
          : t
      )
    }
    case 'DELETE':
      return state.filter(t => t.id !== action.payload)
    case 'TOGGLE':
      return state.map(t =>
        t.id === action.payload ? { ...t, completed: !t.completed } : t
      )
    case 'RESTORE':
      return Array.isArray(action.payload) ? action.payload : state
    default:
      return state
  }
}

export default function useTasks() {
  const [tasks, dispatch] = useReducer(taskReducer, null, loadTasks)

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const addTask = (title, description, date) =>
    dispatch({ type: 'ADD', payload: { title, description, date } })

  const updateTask = (id, title, description, date) =>
    dispatch({ type: 'UPDATE', payload: { id, title, description, date } })

  const deleteTask = (id) =>
    dispatch({ type: 'DELETE', payload: id })

  const toggleTask = (id) =>
    dispatch({ type: 'TOGGLE', payload: id })

  const restoreTasks = (data) =>
    dispatch({ type: 'RESTORE', payload: data })

  return { tasks, addTask, updateTask, deleteTask, toggleTask, restoreTasks }
}
