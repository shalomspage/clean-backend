import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import prisma from '../utils/database'
import { generateToken } from '../utils/jwt'
import { AuthRequest } from '../middleware/auth'
import { generateResetToken, storeResetToken, verifyResetToken, clearResetToken } from '../utils/tokens'
import { sendPasswordResetEmail } from '../utils/email'
import { uploadToCloudinary, getPublicIdFromUrl, deleteFromCloudinary } from '../utils/upload'

export const authController = {
  // Register new user
  async register(req: Request, res: Response) {
    try {
      const { username, email, password, firstName, lastName, phone } = req.body

      console.log('Registration attempt:', { username, email, firstName, lastName })

      // Validation
      if (!username || !email || !password || !firstName || !lastName) {
        return res.status(400).json({ error: 'Missing required fields' })
      }

      // Check if user exists
      const existingUser = await prisma.user.findFirst({
        where: { 
          OR: [
            { email: email },
            { username: username }
          ]
        }
      })

      if (existingUser) {
        return res.status(400).json({ 
          error: 'User with this email or username already exists' 
        })
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12)

      // Create user
      const user = await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: 'MEMBER'
        },
        select: {
          id: true,
          username: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          avatar: true
        }
      })

      // Generate token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      })

      console.log('User created successfully:', user.id)

      res.status(201).json({
        message: 'User created successfully',
        user,
        token
      })

    } catch (error: any) {
      console.error('Registration error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Login user
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' })
      }

      // Find user by email
      const user = await prisma.user.findFirst({
        where: { 
          OR: [
            { email: email },
            { username: email } // Allow login with username too
          ]
        }
      })

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' })
      }

      // Check password - ensure both are strings
      const isPasswordValid = await bcrypt.compare(
        String(password), 
        String(user.password)
      )
      
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid credentials' })
      }

      // Generate token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      })

      // Return user data (excluding password)
      const userWithoutPassword = {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar
      }

      res.json({
        message: 'Login successful',
        user: userWithoutPassword,
        token
      })

    } catch (error: any) {
      console.error('Login error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Check username availability
  async checkUsername(req: Request, res: Response) {
    try {
      const { username } = req.body

      if (!username) {
        return res.status(400).json({ error: 'Username is required' })
      }

      const existingUser = await prisma.user.findUnique({
        where: { username }
      })

      res.json({
        available: !existingUser
      })

    } catch (error: any) {
      console.error('Check username error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Get user profile
  async getProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          avatar: true
        }
      })

      if (!user) {
        return res.status(404).json({ error: 'User not found' })
      }

      res.json({ user })
    } catch (error: any) {
      console.error('Get profile error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Forgot password - send reset email
  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body

      if (!email) {
        return res.status(400).json({ error: 'Email is required' })
      }

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email }
      })

      // Don't reveal if email exists or not for security
      if (!user) {
        console.log('Password reset requested for non-existent email:', email)
        return res.json({ 
          message: 'If the email exists, a password reset link has been sent' 
        })
      }

      // Generate reset token
      const resetToken = generateResetToken()
      
      // Store token in database
      await storeResetToken(user.id, resetToken)

      // Send reset email
      const emailSent = await sendPasswordResetEmail(
        user.email, 
        resetToken, 
        `${user.firstName} ${user.lastName}`
      )

      if (!emailSent) {
        return res.status(500).json({ error: 'Failed to send reset email' })
      }

      console.log('Password reset email sent to:', user.email)

      res.json({ 
        message: 'If the email exists, a password reset link has been sent' 
      })

    } catch (error: any) {
      console.error('Forgot password error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Reset password with token
  async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body

      if (!token || !newPassword) {
        return res.status(400).json({ 
          error: 'Reset token and new password are required' 
        })
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ 
          error: 'Password must be at least 6 characters long' 
        })
      }

      // Verify token
      const { isValid, userId } = await verifyResetToken(token)

      if (!isValid || !userId) {
        return res.status(400).json({ error: 'Invalid or expired reset token' })
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12)

      // Update password and clear reset token
      await prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
          resetToken: null,
          resetTokenExpires: null,
        },
      })

      console.log('Password reset successfully for user:', userId)

      res.json({ 
        message: 'Password has been reset successfully. You can now login with your new password.' 
      })

    } catch (error: any) {
      console.error('Reset password error:', error)
      res.status(500).json({ 
        error: 'Internal server error',
        details: error.message 
      })
    }
  },

  // Upload user avatar
  async uploadAvatar(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      console.log('📸 Upload request received:', {
        hasFile: !!req.file,
        file: req.file ? {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size
        } : 'No file'
      })

      if (!req.file) {
        return res.status(400).json({ error: 'No image file provided' })
      }

      // Upload to Cloudinary
      const avatarUrl = await uploadToCloudinary(req.file.buffer, 'church-users')

      // Get current user to check for existing avatar
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { avatar: true }
      })

      // Delete old avatar from Cloudinary if exists
      if (currentUser?.avatar) {
        const oldPublicId = getPublicIdFromUrl(currentUser.avatar)
        if (oldPublicId) {
          await deleteFromCloudinary(oldPublicId).catch(console.error)
        }
      }

      // Update user with new avatar
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { avatar: avatarUrl },
        select: {
          id: true,
          username: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          avatar: true
        }
      })

      console.log('✅ Avatar uploaded successfully for user:', userId)

      res.json({
        message: 'Avatar uploaded successfully',
        user: updatedUser
      })

    } catch (error: any) {
      console.error('❌ Avatar upload error:', error)
      res.status(500).json({ 
        error: 'Failed to upload avatar',
        details: error.message 
      })
    }
  },

  // Remove user avatar
  async removeAvatar(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      // Get current user to check for existing avatar
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { avatar: true }
      })

      // Delete avatar from Cloudinary if exists
      if (currentUser?.avatar) {
        const publicId = getPublicIdFromUrl(currentUser.avatar)
        if (publicId) {
          await deleteFromCloudinary(publicId).catch(console.error)
        }
      }

      // Update user to remove avatar
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { avatar: null },
        select: {
          id: true,
          username: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          avatar: true
        }
      })

      res.json({
        message: 'Avatar removed successfully',
        user: updatedUser
      })

    } catch (error: any) {
      console.error('Avatar removal error:', error)
      res.status(500).json({ 
        error: 'Failed to remove avatar',
        details: error.message 
      })
    }
  }
}
