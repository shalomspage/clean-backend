import prisma from '../utils/database'
import { sendEmail } from '../utils/email'

export interface NotificationData {
  title: string
  message: string
  type: 'ANNOUNCEMENT' | 'EVENT_REMINDER' | 'SYSTEM' | 'PRAYER_REQUEST'
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
  actionUrl?: string
  eventId?: string
}

export class NotificationService {
  // Create notification for specific user
  static async createUserNotification(userId: string, data: NotificationData) {
    try {
      const notification = await prisma.notification.create({
        data: {
          ...data,
          userId,
          priority: data.priority || 'NORMAL'
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          event: {
            select: {
              id: true,
              title: true,
              date: true
            }
          }
        }
      })

      // Send email if user has email notifications enabled
      const preferences = await prisma.userPreferences.findUnique({
        where: { userId }
      })

      if (preferences?.emailNotifications && notification.user.email) {
        await this.sendEmailNotification(notification)
      }

      return notification
    } catch (error) {
      console.error('Create notification error:', error)
      throw error
    }
  }

  // Create notification for multiple users
  static async createBulkNotifications(userIds: string[], data: NotificationData) {
    try {
      const notifications = await Promise.all(
        userIds.map(userId => 
          prisma.notification.create({
            data: {
              ...data,
              userId,
              priority: data.priority || 'NORMAL'
            }
          })
        )
      )

      // Send emails in background
      this.sendBulkEmailNotifications(userIds, data).catch(console.error)

      return notifications
    } catch (error) {
      console.error('Create bulk notifications error:', error)
      throw error
    }
  }

  // Create announcement for all users
  static async createAnnouncement(data: NotificationData) {
    try {
      const users = await prisma.user.findMany({
        where: {
          role: 'MEMBER', // Or all users including ADMIN?
          userPreferences: {
            announcementAlerts: true
          }
        },
        select: { id: true }
      })

      const userIds = users.map(user => user.id)
      return await this.createBulkNotifications(userIds, data)
    } catch (error) {
      console.error('Create announcement error:', error)
      throw error
    }
  }

  // Send event reminders to RSVP'd users
  static async sendEventReminders(eventId: string) {
    try {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          rsvps: {
            where: { status: 'GOING' },
            include: {
              user: {
                include: {
                  userPreferences: true
                }
              }
            }
          }
        }
      })

      if (!event) {
        throw new Error('Event not found')
      }

      const reminders = await Promise.all(
        event.rsvps
          .filter(rsvp => rsvp.user.userPreferences?.eventReminders)
          .map(rsvp =>
            this.createUserNotification(rsvp.userId, {
              title: `Event Reminder: ${event.title}`,
              message: `Don't forget about ${event.title} on ${event.date.toLocaleDateString()} at ${event.startTime} in ${event.location}`,
              type: 'EVENT_REMINDER',
              eventId: event.id,
              actionUrl: `/events/${event.id}`
            })
          )
      )

      console.log(`Sent ${reminders.length} event reminders for "${event.title}"`)
      return reminders
    } catch (error) {
      console.error('Send event reminders error:', error)
      throw error
    }
  }

  // Send email notification
  private static async sendEmailNotification(notification: any) {
    try {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5aa0;">${notification.title}</h2>
          <p>${notification.message}</p>
          ${notification.actionUrl ? `
            <div style="text-align: center; margin: 20px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}${notification.actionUrl}" 
                 style="background-color: #2c5aa0; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 4px; display: inline-block;">
                View Details
              </a>
            </div>
          ` : ''}
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            You received this notification from ${process.env.CHURCH_NAME || 'Your Church'}.
            <br>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/preferences">Manage notification preferences</a>
          </p>
        </div>
      `

      await sendEmail({
        to: notification.user.email,
        subject: `${process.env.CHURCH_NAME || 'Church'} Notification: ${notification.title}`,
        html
      })

      // Mark as sent
      await prisma.notification.update({
        where: { id: notification.id },
        data: { sentAt: new Date() }
      })

    } catch (error) {
      console.error('Send email notification error:', error)
    }
  }

  // Send bulk email notifications
  private static async sendBulkEmailNotifications(userIds: string[], data: NotificationData) {
    try {
      const users = await prisma.user.findMany({
        where: {
          id: { in: userIds },
          userPreferences: {
            emailNotifications: true
          }
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      })

      for (const user of users) {
        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">${data.title}</h2>
            <p>Hello ${user.firstName},</p>
            <p>${data.message}</p>
            ${data.actionUrl ? `
              <div style="text-align: center; margin: 20px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}${data.actionUrl}" 
                   style="background-color: #2c5aa0; color: white; padding: 12px 24px; 
                          text-decoration: none; border-radius: 4px; display: inline-block;">
                  View Details
                </a>
              </div>
            ` : ''}
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">
              You received this notification from ${process.env.CHURCH_NAME || 'Your Church'}.
              <br>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/preferences">Manage notification preferences</a>
            </p>
          </div>
        `

        await sendEmail({
          to: user.email,
          subject: `${process.env.CHURCH_NAME || 'Church'} Notification: ${data.title}`,
          html
        })
      }

      console.log(`Sent bulk emails to ${users.length} users`)

    } catch (error) {
      console.error('Send bulk email notifications error:', error)
    }
  }

  // Get user notifications
  static async getUserNotifications(userId: string, page: number = 1, limit: number = 20) {
    try {
      const skip = (page - 1) * limit

      const [notifications, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where: { userId },
          include: {
            event: {
              select: {
                id: true,
                title: true,
                date: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit
        }),
        prisma.notification.count({ where: { userId } }),
        prisma.notification.count({ 
          where: { 
            userId, 
            status: 'UNREAD' 
          } 
        })
      ])

      return {
        notifications,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        unreadCount
      }
    } catch (error) {
      console.error('Get user notifications error:', error)
      throw error
    }
  }

  // Mark notification as read
  static async markAsRead(notificationId: string, userId: string) {
    try {
      return await prisma.notification.updateMany({
        where: {
          id: notificationId,
          userId
        },
        data: {
          status: 'READ'
        }
      })
    } catch (error) {
      console.error('Mark as read error:', error)
      throw error
    }
  }

  // Mark all notifications as read
  static async markAllAsRead(userId: string) {
    try {
      return await prisma.notification.updateMany({
        where: {
          userId,
          status: 'UNREAD'
        },
        data: {
          status: 'READ'
        }
      })
    } catch (error) {
      console.error('Mark all as read error:', error)
      throw error
    }
  }
}
