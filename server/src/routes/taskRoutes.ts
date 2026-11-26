import { Router } from 'express'
import * as controller from '../controllers/taskController.js'

const router = Router()

router.get('/', controller.getTasks)
router.get('/:id/history', controller.getHistory)
router.get('/:id', controller.getTask)
router.post('/', controller.createTask)
router.put('/:id', controller.updateTask)
router.patch('/:id/status', controller.updateStatus)
router.delete('/:id', controller.removeTask)

export default router