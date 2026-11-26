
import type {
  Task,
  TaskStatus,
  TaskPriority,
  CreateTaskInput,
  TaskHistory
} from '../types/task.js'

const API_URL = 'http://localhost:5000/api'

const request = async <T>(
  path: string,
  options: RequestInit = {},
  params?: Record<string, string | undefined>
): Promise<T> => {
  const url = new URL(`${API_URL}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, value)
      }
    })
  }

  const response = await fetch(url, options)

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const result = await response.json()
  return result.data as T
}

export const getTasks = (
  status?: TaskStatus,
  priority?: TaskPriority
): Promise<Task[]> =>
  request<Task[]>('/tasks', {}, { status, priority })

export const createTask = (
  task: CreateTaskInput
): Promise<Task> =>
  request<Task>('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  })

export const updateTask = (
  id: number,
  task: CreateTaskInput
): Promise<Task> =>
  request<Task>(`/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  })

export const updateTaskStatus = (
  id: number,
  status: TaskStatus
): Promise<Task> =>
  request<Task>(`/tasks/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  })

export const deleteTask = async (id: number): Promise<void> => {
  await request<unknown>(`/tasks/${id}`, {
    method: 'DELETE'
  })
}

export const getTaskHistory = (
  id: number
): Promise<TaskHistory[]> =>
  request<TaskHistory[]>(`/tasks/${id}/history`)
