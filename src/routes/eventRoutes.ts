import { Router } from 'express'
import { eventsController } from '../controllers/eventsController'
import { authenticateToken, requireRole } from '../middleware/auth'

const router = Router()

// Public routes
router.get('/', eventsController.getEvents)
router.get('/:id', eventsController.getEvent)

// Protected routes
router.post('/', authenticateToken, eventsController.createEvent)
router.put('/:id', authenticateToken, eventsController.updateEvent)
router.delete('/:id', authenticateToken, eventsController.deleteEvent)
router.post('/:id/rsvp', authenticateToken, eventsController.rsvpToEvent)

export default router
