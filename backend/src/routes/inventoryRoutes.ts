/**
 * Inventory management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

/**
 * @route   GET /api/inventory/items
 * @desc    Get all inventory items
 * @access  Private
 */
router.get('/items', asyncHandler(async (req: Request, res: Response) => {
  const items = await prisma.inventoryItem.findMany({
    orderBy: { name: 'asc' }
  });

  res.json({
    success: true,
    data: { items }
  });
}));

/**
 * @route   GET /api/inventory/alerts
 * @desc    Get low stock alerts
 * @access  Private
 */
router.get('/alerts', asyncHandler(async (req: Request, res: Response) => {
  const lowStockItems = await prisma.inventoryItem.findMany({
    where: {
      currentStock: {
        lte: prisma.inventoryItem.fields.minimumStock
      }
    }
  });

  res.json({
    success: true,
    data: { alerts: lowStockItems }
  });
}));

export default router;