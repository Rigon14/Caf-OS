/**
 * User management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { authenticate, requireRole } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All user routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get all users (filtered by role)
 * @access  Private (Manager/Admin only)
 */
router.get('/', requireRole('ADMIN', 'MANAGER'), asyncHandler(async (req: Request, res: Response) => {
  
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true
    },
    orderBy: { name: 'asc' }
  });

  res.json({
    success: true,
    data: { users }
  });
}));

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      error: { message: 'User not found' }
    });
  }

  res.json({
    success: true,
    data: { user }
  });
}));

export default router;