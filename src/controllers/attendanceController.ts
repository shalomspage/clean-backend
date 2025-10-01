import { Request, Response } from 'express'
import prisma from '../utils/database'
import { AuthRequest } from '../middleware/auth'

export const attendanceController = {
  // Check in to event
  async checkIn(req: AuthRequest, res: Response) {
    try {
      const { eventId } = req.params
      const { notes } = req.body
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      // Check if event exists
      const event = await prisma.event.findUnique({
        where: { id: eventId }
      })

      if (!event) {
        return res.status(404).json({ error: 'Event not found' })
      }

      // Check if already checked in (using the unique constraint)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const existingAttendance = await prisma.attendance.findFirst({
        where: {
          eventId,
          userId,
          checkInTime: {
            gte: today,
            lt: tomorrow
          }
        }
      })

      if (existingAttendance) {
        return res.status(400).json({ error: 'Already checked in to this event today' })
      }

      const attendance = await prisma.attendance.create({
        data: {
          eventId,
          userId,
          notes,
          status: 'PRESENT'
        },
        include: {
          event: {
            select: {
              id: true,
              title: true,
              date: true
            }
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      })

      res.status(201).json({
        message: 'Checked in successfully',
        attendance
      })

    } catch (error: any) {
      console.error('Check-in error:', error)
      if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Already checked in to this event' })
      }
      res.status(500).json({ 
        error: 'Failed to check in',
        details: error.message 
      })
    }
  },

  // Check out from event
  async checkOut(req: AuthRequest, res: Response) {
    try {
      const { eventId } = req.params
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const attendance = await prisma.attendance.findFirst({
        where: {
          eventId,
          userId,
          checkInTime: {
            gte: today,
            lt: tomorrow
          },
          checkOutTime: null
        }
      })

      if (!attendance) {
        return res.status(404).json({ error: 'No active check-in found for this event' })
      }

      const updatedAttendance = await prisma.attendance.update({
        where: { id: attendance.id },
        data: {
          checkOutTime: new Date()
        },
        include: {
          event: {
            select: {
              id: true,
              title: true
            }
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      })

      res.json({
        message: 'Checked out successfully',
        attendance: updatedAttendance
      })

    } catch (error: any) {
      console.error('Check-out error:', error)
      res.status(500).json({ 
        error: 'Failed to check out',
        details: error.message 
      })
    }
  },

  // Get attendance for an event (admin only)
  async getEventAttendance(req: AuthRequest, res: Response) {
    try {
      const { eventId } = req.params
      const { date } = req.query

      if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' })
      }

      let where: any = { eventId }

      if (date) {
        const filterDate = new Date(date as string)
        const nextDay = new Date(filterDate)
        nextDay.setDate(nextDay.getDate() + 1)

        where.checkInTime = {
          gte: filterDate,
          lt: nextDay
        }
      }

      const attendance = await prisma.attendance.findMany({
        where,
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
        },
        orderBy: { checkInTime: 'desc' }
      })

      res.json({ attendance })

    } catch (error: any) {
      console.error('Get event attendance error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch attendance',
        details: error.message 
      })
    }
  },

  // Get user's attendance history
  async getUserAttendance(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId
      const { days = '30', page = '1', limit = '20' } = req.query

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      const pageNum = parseInt(page as string)
      const limitNum = parseInt(limit as string)
      const skip = (pageNum - 1) * limitNum

      const daysAgo = new Date()
      daysAgo.setDate(daysAgo.getDate() - parseInt(days as string))

      const [attendance, total] = await Promise.all([
        prisma.attendance.findMany({
          where: {
            userId,
            checkInTime: {
              gte: daysAgo
            }
          },
          include: {
            event: {
              select: {
                id: true,
                title: true,
                type: true,
                date: true,
                ministry: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            }
          },
          orderBy: { checkInTime: 'desc' },
          skip,
          take: limitNum
        }),
        prisma.attendance.count({
          where: {
            userId,
            checkInTime: {
              gte: daysAgo
            }
          }
        })
      ])

      // Calculate attendance stats
      const totalEvents = await prisma.event.count({
        where: {
          date: {
            gte: daysAgo
          },
          status: 'COMPLETED'
        }
      })

      const attendanceRate = totalEvents > 0 ? (attendance.length / totalEvents) * 100 : 0

      res.json({
        attendance,
        stats: {
          totalEvents,
          attended: attendance.length,
          attendanceRate: Math.round(attendanceRate),
          period: `${days} days`
        },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      })

    } catch (error: any) {
      console.error('Get user attendance error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch attendance history',
        details: error.message 
      })
    }
  },

  // Get church-wide attendance analytics (admin only)
  async getAttendanceAnalytics(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' })
      }

      const { startDate, endDate, ministry } = req.query

      let where: any = {}

      if (startDate || endDate) {
        where.checkInTime = {}
        if (startDate) where.checkInTime.gte = new Date(startDate as string)
        if (endDate) {
          const end = new Date(endDate as string)
          end.setDate(end.getDate() + 1)
          where.checkInTime.lt = end
        }
      }

      // If ministry filter, get events for that ministry
      if (ministry) {
        const ministryEvents = await prisma.event.findMany({
          where: { ministryId: ministry as string },
          select: { id: true }
        })
        where.eventId = { in: ministryEvents.map(e => e.id) }
      }

      const [totalAttendance, uniqueAttendees, eventsWithAttendance] = await Promise.all([
        // Total check-ins
        prisma.attendance.count({ where }),

        // Unique attendees
        prisma.attendance.groupBy({
          by: ['userId'],
          where,
          _count: true
        }),

        // Events with attendance count
        prisma.event.findMany({
          where: {
            attendances: {
              some: where
            }
          },
          include: {
            _count: {
              select: {
                attendances: {
                  where: where.attendances || {}
                }
              }
            },
            ministry: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: { date: 'desc' }
        })
      ])

      // Attendance by event type
      const attendanceByType = await prisma.attendance.groupBy({
        by: ['eventId'],
        where,
        _count: true
      })

      const eventTypes = await prisma.event.findMany({
        where: {
          id: { in: attendanceByType.map(a => a.eventId) }
        },
        select: {
          id: true,
          type: true
        }
      })

      const typeStats = eventTypes.reduce((acc, event) => {
        const count = attendanceByType.find(a => a.eventId === event.id)?._count || 0
        acc[event.type] = (acc[event.type] || 0) + count
        return acc
      }, {} as Record<string, number>)

      res.json({
        analytics: {
          totalCheckIns: totalAttendance,
          uniqueAttendees: uniqueAttendees.length,
          eventsWithAttendance: eventsWithAttendance.length,
          attendanceByEventType: typeStats,
          popularEvents: eventsWithAttendance
            .sort((a, b) => b._count.attendances - a._count.attendances)
            .slice(0, 10)
        }
      })

    } catch (error: any) {
      console.error('Get analytics error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch analytics',
        details: error.message 
      })
    }
  },

  // Manual attendance entry (admin only)
  async createManualAttendance(req: AuthRequest, res: Response) {
    try {
      const { eventId, userId, checkInTime, status, notes } = req.body

      if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' })
      }

      if (!eventId || !userId) {
        return res.status(400).json({ error: 'Event ID and User ID are required' })
      }

      const attendance = await prisma.attendance.create({
        data: {
          eventId,
          userId,
          checkInTime: checkInTime ? new Date(checkInTime) : new Date(),
          status: status || 'PRESENT',
          notes
        },
        include: {
          event: {
            select: {
              id: true,
              title: true
            }
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      })

      res.status(201).json({
        message: 'Attendance recorded manually',
        attendance
      })

    } catch (error: any) {
      console.error('Manual attendance error:', error)
      if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Attendance already recorded for this user and event' })
      }
      res.status(500).json({ 
        error: 'Failed to record attendance',
        details: error.message 
      })
    }
  }
}
