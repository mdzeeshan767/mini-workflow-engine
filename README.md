# Mini Workflow Engine

A full-stack task management and workflow tracking application built with **React, TypeScript, Node.js, Express, and SQLite**.

Mini Workflow Engine helps users organize tasks, manage priorities, track progress through workflow stages, and maintain a history of task status changes through a clean and interactive Kanban dashboard.

## Features

- **Task Management** – Create, edit, and delete tasks.
- **Kanban Board** – Organize tasks across four workflow stages:
  - TODO
  - IN_PROGRESS
  - DONE
  - CANCELLED
- **Priority Management** – Assign LOW, MEDIUM, or HIGH priority to tasks.
- **Task History** – Track status changes with timestamps and previous/new status information.
- **Search & Filtering** – Find tasks and filter them by status and priority.
- **Productivity Dashboard** – View task statistics and workflow progress.
- **REST API** – Communicate with the backend through structured REST endpoints.
- **Persistent Storage** – Store task information and history using SQLite.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | SQLite |
| API | REST API |
| Version Control | Git, GitHub |

## Project Structure

```text
mini-workflow-engine/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── pages/
│       │   ├── Dashboard.tsx
│       │   └── Dashboard.css
│       ├── services/
│       │   └── taskService.ts
│       ├── types/
│       │   └── task.ts
│       ├── App.tsx
│       ├── App.css
│       ├── index.css
│       └── main.tsx
│
├── server/
│   └── src/
│       ├── config/
│       │   └── database.ts
│       ├── controllers/
│       │   └── taskController.ts
│       ├── routes/
│       │   └── taskRoutes.ts
│       ├── services/
│       │   └── taskService.ts
│       ├── types/
│       │   └── task.ts
│       ├── app.ts
│       └── server.ts
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mdzeeshan767/mini-workflow-engine.git
```

### 2. Navigate to the project

```bash
cd mini-workflow-engine
```

### 3. Start the backend

Open a terminal:

```bash
cd server
npm install
npm run dev
```

The backend API runs on:

```text
http://localhost:5000
```

### 4. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

The backend exposes the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/tasks` | Retrieve all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| GET | `/api/tasks/:id/history` | Retrieve task history |

Base URL:

```text
http://localhost:5000/api
```

## Workflow

Each task moves through a defined workflow:

```text
TODO → IN_PROGRESS → DONE
          │
          └────────→ CANCELLED
```

Task status changes are recorded in the database, allowing users to review the task's activity history.

## Screenshots

Add screenshots of your application here to demonstrate the dashboard, Kanban board, task creation/editing, and task history.

Example:

```md
![Dashboard](screenshots/dashboard.png)
![Kanban Board](screenshots/kanban-board.png)
![Task History](screenshots/task-history.png)
```

## Future Improvements

- Drag-and-drop task management.
- User authentication and role-based access.
- Team collaboration and task assignment.
- Due dates and deadline reminders.
- Advanced analytics and productivity reports.
- Automated testing and deployment.

## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack application development.
- REST API design and integration.
- React component-based architecture.
- TypeScript for frontend and backend development.
- Database operations using SQLite.
- CRUD operations and workflow management.
- Git-based version control.

## Author

**Md Zeeshan**

- GitHub: [@mdzeeshan767](https://github.com/mdzeeshan767)

---

If you find this project useful or interesting, consider giving the repository a star!
