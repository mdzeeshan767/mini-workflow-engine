
export type TaskStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'DONE'
  | 'CANCELLED'

export type TaskPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'

export interface Task {
  id: number
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  created_at: string
  updated_at: string
}

export interface CreateTaskInput {
  title: string
  description: string
  priority: TaskPriority
}

export interface TaskHistory {
  id: number
  task_id: number
  old_status: TaskStatus | null
  new_status: TaskStatus
  changed_at: string
}
