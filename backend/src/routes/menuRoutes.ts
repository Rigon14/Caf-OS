/**
 * Menu and product management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { authenticate } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All menu routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/menu/categories
 * @desc    Get all categories with products
 * @access  Private
 */
router.get('/categories', asyncHandler(async (req: Request, res: Response) => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      products: {
        where: { isActive: true },
        include: {
          variants: true,
          customizations: {
            include: {
              options: {
                orderBy: { displayOrder: 'asc' }
              }
            },
            orderBy: { displayOrder: 'asc' }
          }
        },
        orderBy: { displayOrder: 'asc' }
      }
    },
    orderBy: { displayOrder: 'asc' }
  });

  res.json({
    success: true,
    data: { categories }
  });
}));

/**
 * @route   GET /api/menu/products
 * @desc    Get all products
 * @access  Private
 */
router.get('/products', asyncHandler(async (req: Request, res: Response) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      category: true,
      variants: true,
      customizations: {
        include: {
          options: true
        }
      }
    },
    orderBy: [
      { category: { displayOrder: 'asc' } },
      { displayOrder: 'asc' }
    ]
  });

  res.json({
    success: true,
    data: { products }
  });
}));

export default router;