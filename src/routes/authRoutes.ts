import { Router } from 'express'
import { authController } from '../controllers/authController'
import { authenticateToken } from '../middleware/auth'
import { upload } from '../utils/upload'

const router = Router()

// Public routes
router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/check-username', authController.checkUsername)
router.post('/forgot-password', authController.forgotPassword)
router.post('/reset-password', authController.resetPassword)

// Protected routes
router.get('/profile', authenticateToken, authController.getProfile)
router.post('/avatar', authenticateToken, upload.single('avatar'), authController.uploadAvatar)
router.delete('/avatar', authenticateToken, authController.removeAvatar)

export default router
