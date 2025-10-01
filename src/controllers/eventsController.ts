import { Request, Response } from 'express'
import prisma from '../utils/database'
import { AuthRequest } from '../middleware/auth'

export const eventsController = {
  // Create new event
  async createEvent(req: AuthRequest, res: Response) {
    try {
      const {
        title,
        description,
        date,
        startTime,
        endTime,
        location,
        type,
        ministryId,
        maxAttendees
      } = req.body

      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      if (!title || !date) {
        return res.status(400).json({ error: 'Title and date are required' })
      }

      const event = await prisma.event.create({
        data: {
          title,
          description,
          date: new Date(date),
          startTime,
          endTime,
          location,
          type: type || 'SERVICE',
          ministryId: ministryId || null,
          maxAttendees: maxAttendees || null,
          createdById: userId
        },
        include: {
          ministry: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          rsvps: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      })

      res.status(201).json({
        message: 'Event created successfully',
        event
      })

    } catch (error: any) {
      console.error('Create event error:', error)
      res.status(500).json({ 
        error: 'Failed to create event',
        details: error.message 
      })
    }
  },

  // Get all events with filters
  async getEvents(req: Request, res: Response) {
    try {
      const { 
        ministry, 
        type, 
        status, 
        fromDate, 
        toDate,
        page = '1',
        limit = '10'
      } = req.query

      const pageNum = parseInt(page as string)
      const limitNum = parseInt(limit as string)
      const skip = (pageNum - 1) * limitNum

      const where: any = {}

      if (ministry) where.ministryId = ministry as string
      if (type) where.type = type as string
      if (status) where.status = status as string

      if (fromDate || toDate) {
        where.date = {}
        if (fromDate) where.date.gte = new Date(fromDate as string)
        if (toDate) where.date.lte = new Date(toDate as string)
      }

      const [events, total] = await Promise.all([
        prisma.event.findMany({
          where,
          include: {
            ministry: true,
            createdBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            },
            rsvps: {
              include: {
                user: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true
                  }
                }
              }
            }
          },
          orderBy: { date: 'asc' },
          skip,
          take: limitNum
        }),
        prisma.event.count({ where })
      ])

      res.json({
        events,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      })

    } catch (error: any) {
      console.error('Get events error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch events',
        details: error.message 
      })
    }
  },

  // Get single event
  async getEvent(req: Request, res: Response) {
    try {
      const { id } = req.params

      const event = await prisma.event.findUnique({
        where: { id },
        include: {
          ministry: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          rsvps: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true
                }
              }
            }
          }
        }
      })

      if (!event) {
        return res.status(404).json({ error: 'Event not found' })
      }

      res.json({ event })

    } catch (error: any) {
      console.error('Get event error:', error)
      res.status(500).json({ 
        error: 'Failed to fetch event',
        details: error.message 
      })
    }
  },

  // Update event
  async updateEvent(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params
      const {
        title,
        description,
        date,
        startTime,
        endTime,
        location,
        type,
        status,
        ministryId,
        maxAttendees
      } = req.body

      const userId = req.user?.userId

      // Check if event exists and user is creator or admin
      const existingEvent = await prisma.event.findUnique({
        where: { id },
        include: { createdBy: true }
      })

      if (!existingEvent) {
        return res.status(404).json({ error: 'Event not found' })
      }

      if (existingEvent.createdById !== userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Not authorized to update this event' })
      }

      const event = await prisma.event.update({
        where: { id },
        data: {
          ...(title && { title }),
          ...(description && { description }),
          ...(date && { date: new Date(date) }),
          ...(startTime && { startTime }),
          ...(endTime && { endTime }),
          ...(location && { location }),
          ...(type && { type }),
          ...(status && { status }),
          ...(ministryId && { ministryId }),
          ...(maxAttendees && { maxAttendees })
        },
        include: {
          ministry: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          rsvps: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      })

      res.json({
        message: 'Event updated successfully',
        event
      })

    } catch (error: any) {
      console.error('Update event error:', error)
      res.status(500).json({ 
        error: 'Failed to update event',
        details: error.message 
      })
    }
  },

  // Delete event
  async deleteEvent(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params
      const userId = req.user?.userId

      // Check if event exists and user is creator or admin
      const existingEvent = await prisma.event.findUnique({
        where: { id },
        include: { createdBy: true }
      })

      if (!existingEvent) {
        return res.status(404).json({ error: 'Event not found' })
      }

      if (existingEvent.createdById !== userId && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Not authorized to delete this event' })
      }

      await prisma.event.delete({
        where: { id }
      })

      res.json({ message: 'Event deleted successfully' })

    } catch (error: any) {
      console.error('Delete event error:', error)
      res.status(500).json({ 
        error: 'Failed to delete event',
        details: error.message 
      })
    }
  },

  // RSVP to event
  async rsvpToEvent(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params
      const { status, guests, notes } = req.body
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' })
      }

      if (!status) {
        return res.status(400).json({ error: 'RSVP status is required' })
      }

      // Check if event exists
      const event = await prisma.event.findUnique({
        where: { id }
      })

      if (!event) {
        return res.status(404).json({ error: 'Event not found' })
      }

      const rsvp = await prisma.rSVP.upsert({
        where: {
          eventId_userId: {
            eventId: id,
            userId: userId
          }
        },
        update: {
          status,
          guests: guests || 0,
          notes
        },
        create: {
          status,
          guests: guests || 0,
          notes,
          eventId: id,
          userId: userId
        },
        include: {
          event: true,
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
        message: 'RSVP submitted successfully',
        rsvp
      })

    } catch (error: any) {
      console.error('RSVP error:', error)
      res.status(500).json({ 
        error: 'Failed to submit RSVP',
        details: error.message 
      })
    }
  }
}
