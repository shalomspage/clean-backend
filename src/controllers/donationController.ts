import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { CreateDonationInput, CreateRecurringDonationInput, CreateCampaignInput } from '../types/donation';

const prisma = new PrismaClient();

export const donationController = {
  // Create one-time donation
  async createDonation(req: Request, res: Response) {
    try {
      const donationData: CreateDonationInput = req.body;
      
      // Get user from authenticated request
      const user = (req as any).user;
      const donorId = user?.userId;

      console.log('🎯 Creating donation with data:', {
        ...donationData,
        donorId,
        amount: donationData.amount
      });

      const donation = await prisma.donation.create({
        data: {
          ...donationData,
          donorId: donorId || null, // Allow null for guest donations
        },
        include: {
          donor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          campaign: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      // Update campaign total if this donation is for a campaign
      if (donationData.campaignId) {
        await prisma.donationCampaign.update({
          where: { id: donationData.campaignId },
          data: {
            currentAmount: {
              increment: donationData.amount
            }
          }
        });
      }

      // Create notification for admin about new donation (only if we have a valid user)
      if (donorId) {
        await prisma.notification.create({
          data: {
            title: 'New Donation Received',
            message: `$${donation.amount} ${donation.category.toLowerCase()} donation from ${donation.isAnonymous ? 'Anonymous' : donation.donorName}`,
            type: 'SYSTEM',
            priority: 'LOW',
            userId: donorId,
          },
        });
      }

      res.status(201).json({
        success: true,
        data: donation,
        message: 'Thank you for your donation!'
      });
    } catch (error: any) {
      console.error('❌ Create donation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process donation',
        error: error.message
      });
    }
  },

  // ... rest of the controller remains the same
  async getDonations(req: Request, res: Response) {
    try {
      const { page = 1, limit = 20, status, category, campaign } = req.query;
      
      const where: any = {};
      if (status) where.paymentStatus = status as string;
      if (category) where.category = category as string;
      if (campaign) where.campaignId = campaign as string;
      
      const donations = await prisma.donation.findMany({
        where,
        include: {
          donor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          campaign: {
            select: {
              id: true,
              title: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      });

      const total = await prisma.donation.count({ where });

      res.json({
        success: true,
        data: donations,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      console.error('❌ Get donations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch donations',
        error: error.message
      });
    }
  },

  async getDonationSummary(req: Request, res: Response) {
    try {
      const totalAmount = await prisma.donation.aggregate({
        where: { paymentStatus: 'completed' },
        _sum: { amount: true },
      });

      const totalDonations = await prisma.donation.count({
        where: { paymentStatus: 'completed' },
      });

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const monthlyAmount = await prisma.donation.aggregate({
        where: {
          paymentStatus: 'completed',
          createdAt: { gte: startOfMonth }
        },
        _sum: { amount: true },
      });

      const recurringDonations = await prisma.recurringDonation.findMany({
        where: { status: 'active' }
      });

      const recurringAmount = recurringDonations.reduce((total, donation) => {
        let multiplier = 1;
        if (donation.frequency === 'QUARTERLY') multiplier = 1/3;
        if (donation.frequency === 'YEARLY') multiplier = 1/12;
        return total + (donation.amount * multiplier);
      }, 0);

      res.json({
        success: true,
        data: {
          totalAmount: totalAmount._sum.amount || 0,
          totalDonations,
          monthlyAmount: monthlyAmount._sum.amount || 0,
          recurringAmount,
          currency: 'USD'
        }
      });
    } catch (error: any) {
      console.error('❌ Get donation summary error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch donation summary',
        error: error.message
      });
    }
  },

  async getUserDonations(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const userId = user?.userId;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      const { page = 1, limit = 10 } = req.query;

      const donations = await prisma.donation.findMany({
        where: { donorId: userId },
        include: {
          campaign: {
            select: {
              id: true,
              title: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      });

      const total = await prisma.donation.count({ where: { donorId: userId } });

      res.json({
        success: true,
        data: donations,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error: any) {
      console.error('❌ Get user donations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user donations',
        error: error.message
      });
    }
  },

  async createCampaign(req: Request, res: Response) {
    try {
      const campaignData: CreateCampaignInput = req.body;

      const campaign = await prisma.donationCampaign.create({
        data: campaignData,
      });

      res.status(201).json({
        success: true,
        data: campaign,
        message: 'Campaign created successfully'
      });
    } catch (error: any) {
      console.error('❌ Create campaign error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create campaign',
        error: error.message
      });
    }
  },

  async getCampaigns(req: Request, res: Response) {
    try {
      const campaigns = await prisma.donationCampaign.findMany({
        include: {
          donations: {
            select: {
              amount: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const campaignsWithProgress = campaigns.map(campaign => {
        const donationCount = campaign.donations.length;
        const currentAmount = campaign.donations.reduce((sum, donation) => sum + donation.amount, 0);
        const progress = campaign.goalAmount ? (currentAmount / campaign.goalAmount) * 100 : 0;

        return {
          ...campaign,
          currentAmount,
          progress,
          donationCount
        };
      });

      res.json({
        success: true,
        data: campaignsWithProgress
      });
    } catch (error: any) {
      console.error('❌ Get campaigns error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch campaigns',
        error: error.message
      });
    }
  }
};
