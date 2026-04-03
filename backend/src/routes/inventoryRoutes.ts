/**
 * Inventory management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { authenticate } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All inventory routes require authentication
router.use(authenticate);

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
  // Use raw SQL to compare currentStock <= minimumStock since Prisma
  // doesn't support field-to-field comparisons in where clauses
  const lowStockItems = await prisma.$queryRaw`
    SELECT id, name, category, unit,
           current_stock AS "currentStock",
           minimum_stock AS "minimumStock",
           cost_per_unit AS "costPerUnit",
           supplier,
           last_restocked_at AS "lastRestockedAt"
    FROM inventory_items
    WHERE current_stock <= minimum_stock
    ORDER BY name ASC
  `;

  res.json({
    success: true,
    data: { alerts: lowStockItems }
  });
}));

export default router;