import { Router } from 'express'
import { notificationController } from '../controllers/notificationController'
import { authenticateToken, requireRole } from '../middleware/auth'

const router = Router()

// User routes
router.get('/', authenticateToken, notificationController.getNotifications)
router.patch('/:id/read', authenticateToken, notificationController.markAsRead)
router.patch('/read-all', authenticateToken, notificationController.markAllAsRead)
router.get('/preferences', authenticateToken, notificationController.getPreferences)
router.put('/preferences', authenticateToken, notificationController.updatePreferences)

// Admin routes
router.post('/announcements', authenticateToken, requireRole(['ADMIN']), notificationController.createAnnouncement)
router.post('/events/:eventId/reminders', authenticateToken, requireRole(['ADMIN']), notificationController.sendEventReminder)

export default router
