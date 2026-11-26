
import express from 'express'
import cors from 'cors'
import taskRoutes from './routes/taskRoutes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Mini Workflow Engine API is running'
  })
})
app.get('/test', (_req, res) => {
  res.send('Test route working')
})

app.use('/api/tasks', taskRoutes)

export default app
