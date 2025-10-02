import { Router } from 'express';
import { createPost, getPosts, getPostBySlug, addComment } from '../controllers/postController';
import { authenticateToken } from '../middleware/auth';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

// Public routes - use specific paths to avoid conflicts
router.get('/list', getPosts);
router.get('/slug/:slug', getPostBySlug);

// Authenticated routes
router.post('/:postId/comments', authenticateToken, addComment);

// Admin routes  
router.post('/create', authenticateToken, adminAuth, createPost);

export default router;
