import { Router } from 'express'
import { workersController } from '../controllers/workersController'

const router = Router()

// Worker routes
router.get('/', workersController.getWorkers)
router.get('/:id', workersController.getWorkerById)
router.get('/role/:role', workersController.getWorkersByRole)

export default router
