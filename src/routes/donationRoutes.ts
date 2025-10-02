import { Router } from 'express';
import { donationController } from '../controllers/donationController';
import { authenticateToken } from '../middleware/auth';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

// Public routes
router.post('/give', donationController.createDonation); // Public donation endpoint
router.get('/campaigns', donationController.getCampaigns);

// Authenticated user routes
router.get('/my-donations', authenticateToken, donationController.getUserDonations);

// Admin routes
router.get('/admin/all', authenticateToken, adminAuth, donationController.getDonations);
router.get('/admin/summary', authenticateToken, adminAuth, donationController.getDonationSummary);
router.post('/admin/campaigns', authenticateToken, adminAuth, donationController.createCampaign);

export default router;
