
import type { Request, Response, NextFunction } from 'express'
import * as taskService from '../services/taskService.js'
import type { TaskPriority, TaskStatus } from '../types/task.js'

const statuses = ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']
const priorities = ['LOW', 'MEDIUM', 'HIGH']

export function getTasks(req: Request, res: Response) {
  const { status, priority } = req.query

  if (status && !statuses.includes(String(status))) {
    return res.status(400).json({ message: 'Invalid status' })
  }

  if (priority && !priorities.includes(String(priority))) {
    return res.status(400).json({ message: 'Invalid priority' })
  }

  const tasks = taskService.getAllTasks(
    status ? String(status) : undefined,
    priority ? String(priority) : undefined
  )

  return res.json({ success: true, data: tasks })
}

export function getTask(req: Request, res: Response) {
  const task = taskService.getTaskById(Number(req.params.id))

  if (!task) {
    return res.status(404).json({ message: 'Task not found' })
  }

  return res.json({ success: true, data: task })
}

export function createTask(req: Request, res: Response) {
  const { title, description = '', priority = 'MEDIUM' } = req.body

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ message: 'Title is required' })
  }

  if (title.trim().length > 150) {
    return res.status(400).json({ message: 'Title must be 150 characters or less' })
  }

  if (typeof description !== 'string') {
    return res.status(400).json({ message: 'Description must be text' })
  }

  if (description.length > 2000) {
    return res.status(400).json({ message: 'Description must be 2000 characters or less' })
  }

  if (!priorities.includes(priority)) {
    return res.status(400).json({ message: 'Invalid priority' })
  }

  const task = taskService.createTask(
    title.trim(),
    description.trim(),
    priority as TaskPriority
  )

  return res.status(201).json({ success: true, data: task })
}

export function updateTask(req: Request, res: Response) {
  const { title, description = '', priority = 'MEDIUM' } = req.body

  if (typeof title !== 'string' || !title.trim() || title.trim().length > 150) {
    return res.status(400).json({ message: 'Valid title is required (maximum 150 characters)' })
  }

  if (typeof description !== 'string' || description.length > 2000) {
    return res.status(400).json({ message: 'Invalid description' })
  }

  if (!priorities.includes(priority)) {
    return res.status(400).json({ message: 'Invalid priority' })
  }

  const task = taskService.updateTask(
    Number(req.params.id),
    title.trim(),
    description.trim(),
    priority as TaskPriority
  )

  if (!task) {
    return res.status(404).json({ message: 'Task not found' })
  }

  return res.json({ success: true, data: task })
}

export function updateStatus(req: Request, res: Response) {
  const { status } = req.body

  if (!statuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' })
  }

  const task = taskService.changeTaskStatus(
    Number(req.params.id),
    status as TaskStatus
  )

  if (!task) {
    return res.status(404).json({ message: 'Task not found' })
  }

  return res.json({ success: true, data: task })
}

export function removeTask(req: Request, res: Response) {
  const deleted = taskService.deleteTask(Number(req.params.id))

  if (!deleted) {
    return res.status(404).json({ message: 'Task not found' })
  }

  return res.json({ success: true, message: 'Task deleted successfully' })
}

export function getHistory(req: Request, res: Response) {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid task ID' })
  }

  const task = taskService.getTaskById(id)

  if (!task) {
    return res.status(404).json({ message: 'Task not found' })
  }

  const history = taskService.getTaskHistory(id)

  return res.json({ success: true, data: history })
}
