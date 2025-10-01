import { Request, Response } from 'express'
import { NotificationService } from '../services/notificationService'
import { AuthRequest } from '../middleware/auth'
import prisma from '../utils/database'

export const notificationController = {
  // Get user notifications
  async getNotifications(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      const { page = '1', limit = '20' } = req.query

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const pageNum = parseInt(page as string)
      const limitNum = parseInt(limit as string)

      const result = await NotificationService.getUserNotifications(
        userId, 
        pageNum, 
        limitNum
      )

      res.json(result)

    } catch (error: any) {
      console.error('Get notifications error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch notifications',
        details: error.message 
      })
    }
  },

  // Create announcement (admin only)
  async createAnnouncement(req: AuthRequest, res: Response) {
    try {
      const { title, message, priority, actionUrl } = req.body

      if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' })
      }

      if (!title || !message) {
        return res.status(400).json({ error: 'Title and message are required' })
      }

      const notifications = await NotificationService.createAnnouncement({
        title,
        message,
        type: 'ANNOUNCEMENT',
        priority,
        actionUrl
      })

      res.status(201).json({
        message: 'Announcement sent successfully',
        notificationsSent: notifications.length
      })

    } catch (error: any) {
      console.error('Create announcement error:', error)
      res.status(500).json({ 
        error: 'Failed to create announcement',
        details: error.message 
      })
    }
  },

  // Send event reminder (admin only)
  async sendEventReminder(req: AuthRequest, res: Response) {
    try {
      const { eventId } = req.params

      if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' })
      }

      const reminders = await NotificationService.sendEventReminders(eventId)

      res.json({
        message: 'Event reminders sent successfully',
        remindersSent: reminders.length
      })

    } catch (error: any) {
      console.error('Send event reminder error:', error)
      res.status(500).json({ 
        error: 'Failed to send event reminders',
        details: error.message 
      })
    }
  },

  // Mark notification as read
  async markAsRead(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const result = await NotificationService.markAsRead(id, userId)

      if (result.count === 0) {
        return res.status(404).json({ error: 'Notification not found' })
      }

      res.json({ message: 'Notification marked as read' })

    } catch (error: any) {
      console.error('Mark as read error:', error)
      res.status(500).json({ 
        error: 'Failed to mark notification as read',
        details: error.message 
      })
    }
  },

  // Mark all notifications as read
  async markAllAsRead(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const result = await NotificationService.markAllAsRead(userId)

      res.json({ 
        message: 'All notifications marked as read',
        markedCount: result.count
      })

    } catch (error: any) {
      console.error('Mark all as read error:', error)
      res.status(500).json({ 
        error: 'Failed to mark notifications as read',
        details: error.message 
      })
    }
  },

  // Get notification preferences
  async getPreferences(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const preferences = await prisma.userPreferences.findUnique({
        where: { userId }
      })

      // Create default preferences if they don't exist
      if (!preferences) {
        const newPreferences = await prisma.userPreferences.create({
          data: { userId }
        })
        return res.json({ preferences: newPreferences })
      }

      res.json({ preferences })

    } catch (error: any) {
      console.error('Get preferences error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch preferences',
        details: error.message 
      })
    }
  },

  // Update notification preferences
  async updatePreferences(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      const {
        emailNotifications,
        smsNotifications,
        pushNotifications,
        eventReminders,
        announcementAlerts,
        prayerRequestAlerts,
        eventReminderHours
      } = req.body

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const preferences = await prisma.userPreferences.upsert({
        where: { userId },
        update: {
          ...(emailNotifications !== undefined && { emailNotifications }),
          ...(smsNotifications !== undefined && { smsNotifications }),
          ...(pushNotifications !== undefined && { pushNotifications }),
          ...(eventReminders !== undefined && { eventReminders }),
          ...(announcementAlerts !== undefined && { announcementAlerts }),
          ...(prayerRequestAlerts !== undefined && { prayerRequestAlerts }),
          ...(eventReminderHours !== undefined && { eventReminderHours })
        },
        create: {
          userId,
          emailNotifications: emailNotifications ?? true,
          smsNotifications: smsNotifications ?? false,
          pushNotifications: pushNotifications ?? true,
          eventReminders: eventReminders ?? true,
          announcementAlerts: announcementAlerts ?? true,
          prayerRequestAlerts: prayerRequestAlerts ?? true,
          eventReminderHours: eventReminderHours ?? 24
        }
      })

      res.json({
        message: 'Preferences updated successfully',
        preferences
      })

    } catch (error: any) {
      console.error('Update preferences error:', error)
      res.status(500).json({ 
        error: 'Failed to update preferences',
        details: error.message 
      })
    }
  }
}
