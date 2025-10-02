import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create new post
export const createPost = async (req: Request, res: Response) => {
  try {
    const { title, content, excerpt, category, featured, image } = req.body;
    
    // Debug: Check the entire request object
    console.log('=== CREATE POST DEBUG ===');
    console.log('Request headers:', req.headers);
    console.log('Request user property:', (req as any).user);
    console.log('Request body:', req.body);
    
    // Get user from authenticated request
    const user = (req as any).user;
    
    if (!user) {
      console.log('❌ No user object found in request');
      return res.status(401).json({
        success: false,
        message: 'Authentication required - no user object'
      });
    }
    
    console.log('✅ User object found:', user);
    
    const authorId = user.userId;
    
    if (!authorId) {
      console.log('❌ No userId found in user object');
      console.log('User object keys:', Object.keys(user));
      return res.status(401).json({
        success: false,
        message: 'Authentication required - no user ID found'
      });
    }

    console.log('✅ Author ID:', authorId);

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);

    console.log('✅ Creating post with data:', {
      title, slug, authorId, category
    });

    const post = await prisma.post.create({
      data: {
        title,
        content,
        excerpt: excerpt || null,
        category: category || 'ANNOUNCEMENT',
        featured: featured || false,
        image: image || null,
        slug,
        authorId: authorId,
        status: 'PUBLISHED'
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

    console.log('✅ Post created successfully:', post.id);

    res.status(201).json({
      success: true,
      data: post,
      message: 'Post created successfully'
    });
  } catch (error: any) {
    console.error('❌ Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create post',
      error: error.message
    });
  }
};

// Keep other functions the same but simplified
export const getPosts = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const posts = await prisma.post.findMany({
      where: { status: 'PUBLISHED' },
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
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    const total = await prisma.post.count({ where: { status: 'PUBLISHED' } });

    res.json({
      success: true,
      data: posts,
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
      message: 'Failed to fetch posts',
      error: error.message
    });
  }
};

export const getPostBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const post = await prisma.post.findUnique({
      where: { slug },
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

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch post',
      error: error.message
    });
  }
};

export const addComment = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    
    const user = (req as any).user;
    const authorId = user?.userId;
    
    if (!authorId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: authorId,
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
      data: comment,
      message: 'Comment added successfully'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    });
  }
};
