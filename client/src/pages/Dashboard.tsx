
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskHistory
} from '../services/taskService'

import type {
  Task,
  TaskStatus,
  TaskPriority,
  TaskHistory
} from '../types/task'

import './Dashboard.css'

const statuses: TaskStatus[] = [
  'TODO',
  'IN_PROGRESS',
  'DONE',
  'CANCELLED'
]

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [history, setHistory] = useState<TaskHistory[]>([])
  const [selectedTask, setSelectedTask] = useState<number | null>(null)

  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('ALL')

  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<number | null>(null)

  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM')

  // LOAD TASKS
  const loadTasks = async () => {
    try {
      setError('')
      const data = await getTasks()
      setTasks(data)
    } catch {
      setError('Unable to load tasks. Check whether the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadTasks()
  }, [])

  // FILTER TASKS
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesPriority =
        priorityFilter === 'ALL' ||
        task.priority.toUpperCase() === priorityFilter.toUpperCase()

      return matchesSearch && matchesPriority
    })
  }, [tasks, search, priorityFilter])

  // TASK CATEGORIES
  const todoTasks = filteredTasks.filter(task => task.status === 'TODO')

  const progressTasks = filteredTasks.filter(
    task => task.status === 'IN_PROGRESS'
  )

  const doneTasks = filteredTasks.filter(task => task.status === 'DONE')

  const cancelledTasks = filteredTasks.filter(
    task => task.status === 'CANCELLED'
  )

  // STATISTICS
  const completedCount = tasks.filter(
    task => task.status === 'DONE'
  ).length

  const completionRate = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0

  // RESET FORM
  const resetForm = () => {
    setTitle('')
    setDescription('')
    setPriority('MEDIUM')
    setEditingTask(null)
    setShowForm(false)
  }

  // CREATE TASK
  const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!title.trim()) return

    try {
      setError('')

      await createTask({
        title: title.trim(),
        description: description.trim(),
        priority
      })

      resetForm()
      await loadTasks()
    } catch {
      setError('Could not create task. Please try again.')
    }
  }

  // OPEN EDIT FORM
  const handleOpenEdit = (task: Task) => {
    setEditingTask(task.id)
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // UPDATE TASK
  const handleEditTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (editingTask === null || !title.trim()) return

    try {
      setError('')

      await updateTask(editingTask, {
        title: title.trim(),
        description: description.trim(),
        priority
      })

      resetForm()
      await loadTasks()

    } catch {
      setError('Could not update task. Please try again.')
    }
  }

  // LOAD TASK HISTORY
  const handleShowHistory = async (id: number) => {
    setSelectedTask(id)
    setHistory([])
    setHistoryLoading(true)
    setError('')

    try {
      const data = await getTaskHistory(id)
      setHistory(data)
    } catch (error) {
      console.error('History loading failed:', error)
      setError('Could not load task history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  // CHANGE TASK STATUS
  const handleStatusChange = async (
    id: number,
    status: TaskStatus
  ) => {
    try {
      setError('')

      await updateTaskStatus(id, status)
      await loadTasks()

      if (selectedTask === id) {
        await handleShowHistory(id)
      }
    } catch {
      setError('Could not update task status.')
    }
  }

  // DELETE TASK
  const handleDeleteTask = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      setError('')

      await deleteTask(id)

      if (selectedTask === id) {
        setSelectedTask(null)
        setHistory([])
      }

      if (editingTask === id) {
        resetForm()
      }

      await loadTasks()
    } catch {
      setError('Could not delete task.')
    }
  }

  // SELECTED TASK DETAILS
  const selectedTaskDetails = tasks.find(
    task => task.id === selectedTask
  )

  // TASK CARD
  const renderTask = (task: Task) => (
    <article className="task-card" key={task.id}>

      <div className="task-card-top">
        <span className={`priority priority-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>

        <div className="task-actions">
          <button
            type="button"
            className="edit-button"
            onClick={() => handleOpenEdit(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            ✎
          </button>

          <button
            type="button"
            className="delete-button"
            onClick={() => handleDeleteTask(task.id)}
            aria-label={`Delete ${task.title}`}
          >
            ×
          </button>
        </div>
      </div>

      <h3>{task.title}</h3>

      <p>{task.description || 'No description provided.'}</p>

      <div className="task-card-bottom">
        <select
          value={task.status}
          onChange={event =>
            handleStatusChange(
              task.id,
              event.target.value as TaskStatus
            )
          }
          aria-label={`Change status of ${task.title}`}
        >
          {statuses.map(status => (
            <option key={status} value={status}>
              {status.replace('_', ' ')}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="history-button"
          onClick={() => {
            void handleShowHistory(task.id)
          }}
        >
          History
        </button>
      </div>
    </article>
  )

  return (
    <div className="workflow-app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>FLOW</span>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-label">WORKSPACE</span>

          <a className="nav-item active" href="#dashboard">
            ▦ Dashboard
          </a>

          <a className="nav-item" href="#tasks">
            ▣ Tasks
          </a>

          <a className="nav-item" href="#history">
            ◷ Task History
          </a>

          <span className="nav-label">PREFERENCES</span>

          <a className="nav-item" href="#settings">
            ⚙ Settings
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="online-dot" />
          System connected
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>

            <h1>Workflow Overview</h1>

            <p>Manage your tasks and track your progress.</p>
          </div>

          <button
            type="button"
            className="create-button"
            onClick={() => {
              if (showForm) {
                resetForm()
              } else {
                setEditingTask(null)
                setTitle('')
                setDescription('')
                setPriority('MEDIUM')
                setShowForm(true)
              }
            }}
          >
            {showForm && editingTask === null
              ? 'Cancel'
              : '+ Create New Task'}
          </button>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* FILTERS */}
        <div className="board-filters">
          <input
            className="search-input"
            placeholder="Search tasks..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select
            className="priority-filter"
            value={priorityFilter}
            onChange={event => setPriorityFilter(event.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        {/* CREATE / EDIT TASK FORM */}
        {showForm && (
          <form
            className="task-form"
            onSubmit={
              editingTask !== null
                ? handleEditTask
                : handleCreateTask
            }
          >
            <h2>
              {editingTask !== null
                ? 'Edit Task'
                : 'Create a new task'}
            </h2>

            <input
              placeholder="Task title"
              value={title}
              onChange={event => setTitle(event.target.value)}
              maxLength={150}
              required
            />

            <textarea
              placeholder="Task description"
              value={description}
              onChange={event => setDescription(event.target.value)}
              maxLength={2000}
            />

            <select
              value={priority}
              onChange={event =>
                setPriority(event.target.value as TaskPriority)
              }
            >
              <option value="LOW">Low priority</option>
              <option value="MEDIUM">Medium priority</option>
              <option value="HIGH">High priority</option>
            </select>

            <div className="form-actions">
              <button
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="create-button">
                {editingTask !== null
                  ? 'Save Changes'
                  : 'Save Task'}
              </button>
            </div>
          </form>
        )}

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
            <small>All tasks</small>
          </div>

          <div className="stat-card">
            <span>To Do</span>
            <strong>
              {tasks.filter(task => task.status === 'TODO').length}
            </strong>
            <small>Waiting to start</small>
          </div>

          <div className="stat-card">
            <span>In Progress</span>
            <strong>
              {tasks.filter(task => task.status === 'IN_PROGRESS').length}
            </strong>
            <small>Currently active</small>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedCount}</strong>
            <small>{completionRate}% completion</small>
          </div>

        </section>

        {/* KANBAN BOARD */}
        <section className="board-section" id="tasks">

          <div className="board-heading">
            <div>
              <h2>Kanban Board</h2>
              <p>Track your workflow at every stage.</p>
            </div>

            <input
              className="search-input"
              placeholder="Search tasks..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          {loading ? (
            <p className="empty-message">Loading tasks...</p>
          ) : (
            <div className="kanban-board">

              <section className="kanban-column">
                <h3>TO DO <span>{todoTasks.length}</span></h3>

                {todoTasks.length
                  ? todoTasks.map(renderTask)
                  : <p className="empty-message">No tasks here</p>}
              </section>

              <section className="kanban-column">
                <h3>IN PROGRESS <span>{progressTasks.length}</span></h3>

                {progressTasks.length
                  ? progressTasks.map(renderTask)
                  : <p className="empty-message">No tasks here</p>}
              </section>

              <section className="kanban-column">
                <h3>DONE <span>{doneTasks.length}</span></h3>

                {doneTasks.length
                  ? doneTasks.map(renderTask)
                  : <p className="empty-message">No tasks here</p>}
              </section>

              <section className="kanban-column">
                <h3>CANCELLED <span>{cancelledTasks.length}</span></h3>

                {cancelledTasks.length
                  ? cancelledTasks.map(renderTask)
                  : <p className="empty-message">No tasks here</p>}
              </section>

            </div>
          )}
        </section>
      </main>

      {/* RIGHT PANEL */}
      <aside className="right-panel">

        {/* PRODUCTIVITY */}
        <section>
          <h2>Productivity Overview</h2>

          <div className="productivity-card">
            <p>Tasks Completed</p>

            <div
              className="completion-ring"
              style={{
                background: `conic-gradient(#20c7bd ${completionRate}%, #303b45 0)`
              }}
            >
              <div className="ring-inner">
                <strong>{completionRate}%</strong>
                <span>Complete</span>
              </div>
            </div>

            <div className="completion-legend">
              <span>● Completed {completionRate}%</span>
              <span>● Remaining {100 - completionRate}%</span>
            </div>
          </div>
        </section>

        {/* TASK HISTORY */}
        <section className="history-section" id="history">

          <p style={{ color: 'white', fontSize: '14px' }}>
            Selected Task ID: {selectedTask ?? 'None'}
          </p>

          <p style={{ color: '#20c7bd', fontSize: '14px' }}>
            History Records: {history.length}
          </p>

          <h2>Task History</h2>

          {selectedTask === null ? (
            <p className="empty-message">
              Select History on a task to inspect its changes.
            </p>
          ) : (
            <>
              <h3>
                {selectedTaskDetails?.title ?? 'Selected Task'}
              </h3>

              {historyLoading ? (
                <p className="empty-message">
                  Loading task history...
                </p>
              ) : history.length === 0 ? (
                <p className="empty-message">
                  No history available for this task.
                </p>
              ) : (
                <div className="history-list">
                  {history.map(item => (
                    <div className="history-item" key={item.id}>
                      <strong>
                        {item.old_status ?? 'CREATED'}
                      </strong>

                      <span>
                        → {item.new_status}
                      </span>

                      <small>
                        {new Date(item.changed_at).toLocaleString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

      </aside>
    </div>
  )
}

export default Dashboard
