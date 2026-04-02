/**
 * Table management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

/**
 * @route   GET /api/tables
 * @desc    Get all tables with current status
 * @access  Private
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const tables = await prisma.table.findMany({
    include: {
      orders: {
        where: {
          status: {
            in: ['CONFIRMED', 'PREPARING', 'READY']
          }
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalAmount: true,
          createdAt: true
        }
      },
      reservations: {
        where: {
          status: 'CONFIRMED',
          reservedAt: {
            gte: new Date()
          }
        }
      }
    },
    orderBy: { tableNumber: 'asc' }
  });

  res.json({
    success: true,
    data: { tables }
  });
}));

/**
 * @route   PUT /api/tables/:id/status
 * @desc    Update table status
 * @access  Private
 */
router.put('/:id/status', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const table = await prisma.table.update({
    where: { id },
    data: { status }
  });

  res.json({
    success: true,
    data: { table }
  });
}));

export default router;