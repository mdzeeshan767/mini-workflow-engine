
import db from '../config/database.js'
import type {
  Task,
  TaskStatus,
  TaskPriority
} from '../types/task.js'

export function getAllTasks(
  status?: string,
  priority?: string
): Task[] {
  let query = 'SELECT * FROM tasks WHERE 1 = 1'
  const params: string[] = []

  if (status) {
    query += ' AND status = ?'
    params.push(status)
  }

  if (priority) {
    query += ' AND priority = ?'
    params.push(priority)
  }

  query += ' ORDER BY created_at DESC'

  return db.prepare(query).all(...params) as Task[]
}

export function getTaskById(id: number): Task | undefined {
  return db.prepare(
    'SELECT * FROM tasks WHERE id = ?'
  ).get(id) as Task | undefined
}

export function createTask(
  title: string,
  description: string,
  priority: TaskPriority
): Task {
  const result = db.prepare(`
    INSERT INTO tasks (title, description, priority)
    VALUES (?, ?, ?)
  `).run(title, description, priority)

  const id = Number(result.lastInsertRowid)

  db.prepare(`
    INSERT INTO task_history (task_id, old_status, new_status)
    VALUES (?, NULL, 'TODO')
  `).run(id)

  return getTaskById(id)!
}

export function updateTask(
  id: number,
  title: string,
  description: string,
  priority: TaskPriority
): Task | undefined {
  const result = db.prepare(`
    UPDATE tasks
    SET title = ?, description = ?, priority = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(title, description, priority, id)

  if (result.changes === 0) return undefined

  return getTaskById(id)
}

export function changeTaskStatus(
  id: number,
  newStatus: TaskStatus
): Task | undefined {
  const task = getTaskById(id)

  if (!task) return undefined
  if (task.status === newStatus) return task

  const transaction = db.transaction(() => {
    db.prepare(`
      UPDATE tasks
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newStatus, id)

    db.prepare(`
      INSERT INTO task_history (task_id, old_status, new_status)
      VALUES (?, ?, ?)
    `).run(id, task.status, newStatus)
  })

  transaction()

  return getTaskById(id)
}

export function deleteTask(id: number): boolean {
  const result = db.prepare(
    'DELETE FROM tasks WHERE id = ?'
  ).run(id)

  return result.changes > 0
}

export function getTaskHistory(id: number) {
  return db.prepare(`
    SELECT * FROM task_history
    WHERE task_id = ?
    ORDER BY changed_at DESC, id DESC
  `).all(id)
}
