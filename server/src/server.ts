
import app from './app.js'
import db from './config/database.js'

const PORT = 5000

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})

process.on('SIGINT', () => {
  db.close()
  process.exit(0)
})
