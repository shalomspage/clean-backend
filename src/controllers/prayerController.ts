import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreatePrayerRequestInput, UpdatePrayerRequestInput, CreatePrayerUpdateInput } from '../types/prayer';

const prisma = new PrismaClient();

export const prayerController = {
  // Create prayer request
  async createPrayerRequest(req: Request, res: Response) {
    try {
      const prayerData: CreatePrayerRequestInput = req.body;
      const user = (req as any).user;
      const authorId = user?.userId;

      if (!authorId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const prayerRequest = await prisma.prayerRequest.create({
        data: {
          ...prayerData,
          authorId,
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          ministry: {
            select: {
              id: true,
              name: true,
            },
          },
          prayers: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
          },
          updates: {
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      // Create notification for prayer request (to admins or relevant ministry)
      await prisma.notification.create({
        data: {
          title: 'New Prayer Request',
          message: `New prayer request: ${prayerRequest.title}`,
          type: 'PRAYER_REQUEST',
          priority: prayerRequest.isUrgent ? 'HIGH' : 'NORMAL',
          userId: authorId, // Or send to ministry leaders
        },
      });

      res.status(201).json({
        success: true,
        data: {
          ...prayerRequest,
          prayerCount: prayerRequest.prayers.length,
        },
        message: 'Prayer request created successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to create prayer request',
        error: error.message
      });
    }
  },

  // Get prayer requests (with filters)
  async getPrayerRequests(req: Request, res: Response) {
    try {
      const { 
        page = 1, 
        limit = 20, 
        status, 
        ministry, 
        publicOnly = 'true' 
      } = req.query;

      const where: any = {};
      
      if (status) where.status = status as string;
      if (ministry) where.ministryId = ministry as string;
      if (publicOnly === 'true') where.isPublic = true;

      const prayerRequests = await prisma.prayerRequest.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          ministry: {
            select: {
              id: true,
              name: true,
            },
          },
          prayers: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
          },
          updates: {
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
            take: 1, // Get only latest update
          },
        },
        orderBy: [
          { isUrgent: 'desc' },
          { createdAt: 'desc' }
        ],
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      });

      const total = await prisma.prayerRequest.count({ where });

      // Add prayerCount to each request
      const requestsWithCount = prayerRequests.map(request => ({
        ...request,
        prayerCount: request.prayers.length,
      }));

      res.json({
        success: true,
        data: requestsWithCount,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch prayer requests',
        error: error.message
      });
    }
  },

  // Get single prayer request
  async getPrayerRequest(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const prayerRequest = await prisma.prayerRequest.findUnique({
        where: { id },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          ministry: {
            select: {
              id: true,
              name: true,
            },
          },
          prayers: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
          },
          updates: {
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!prayerRequest) {
        return res.status(404).json({
          success: false,
          message: 'Prayer request not found'
        });
      }

      res.json({
        success: true,
        data: {
          ...prayerRequest,
          prayerCount: prayerRequest.prayers.length,
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch prayer request',
        error: error.message
      });
    }
  },

  // Add prayer (user commits to pray)
  async addPrayer(req: Request, res: Response) {
    try {
      const { prayerRequestId } = req.params;
      const user = (req as any).user;
      const userId = user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const prayer = await prisma.prayer.create({
        data: {
          prayerRequestId,
          userId,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          prayerRequest: {
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        data: prayer,
        message: 'Thank you for praying!'
      });
    } catch (error: any) {
      // Handle unique constraint violation (already praying)
      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          message: 'You are already praying for this request'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to add prayer',
        error: error.message
      });
    }
  },

  // Add prayer update
  async addPrayerUpdate(req: Request, res: Response) {
    try {
      const { prayerRequestId } = req.params;
      const updateData: CreatePrayerUpdateInput = req.body;
      const user = (req as any).user;
      const authorId = user?.userId;

      if (!authorId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const prayerUpdate = await prisma.prayerUpdate.create({
        data: {
          ...updateData,
          prayerRequestId,
          authorId,
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        data: prayerUpdate,
        message: 'Update added successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to add prayer update',
        error: error.message
      });
    }
  },

  // Update prayer request status
  async updatePrayerRequest(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData: UpdatePrayerRequestInput = req.body;

      const prayerRequest = await prisma.prayerRequest.update({
        where: { id },
        data: updateData,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          prayers: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
          },
          updates: {
            include: {
              author: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  avatar: true,
                },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      res.json({
        success: true,
        data: {
          ...prayerRequest,
          prayerCount: prayerRequest.prayers.length,
        },
        message: 'Prayer request updated successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to update prayer request',
        error: error.message
      });
    }
  }
};
