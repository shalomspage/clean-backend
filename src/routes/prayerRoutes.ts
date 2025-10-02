import { Router } from 'express';
import { prayerController } from '../controllers/prayerController';
import { authenticateToken } from '../middleware/auth';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

// Public routes
router.get('/list', prayerController.getPrayerRequests);
router.get('/:id', prayerController.getPrayerRequest);

// Authenticated routes
router.post('/create', authenticateToken, prayerController.createPrayerRequest);
router.post('/:prayerRequestId/pray', authenticateToken, prayerController.addPrayer);
router.post('/:prayerRequestId/updates', authenticateToken, prayerController.addPrayerUpdate);

// Admin routes
router.put('/:id', authenticateToken, adminAuth, prayerController.updatePrayerRequest);

export default router;
