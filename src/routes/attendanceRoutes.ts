import { Router } from 'express'
import { attendanceController } from '../controllers/attendanceController'
import { authenticateToken, requireRole } from '../middleware/auth'

const router = Router()

// User routes
router.post('/events/:eventId/check-in', authenticateToken, attendanceController.checkIn)
router.post('/events/:eventId/check-out', authenticateToken, attendanceController.checkOut)
router.get('/user/history', authenticateToken, attendanceController.getUserAttendance)

// Admin routes
router.get('/events/:eventId', authenticateToken, requireRole(['ADMIN']), attendanceController.getEventAttendance)
router.get('/analytics', authenticateToken, requireRole(['ADMIN']), attendanceController.getAttendanceAnalytics)
router.post('/manual', authenticateToken, requireRole(['ADMIN']), attendanceController.createManualAttendance)

export default router
