/**
 * Order management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { tableId, items, notes } = req.body;
  
  // TODO: Get waiterId from auth middleware
  const waiterId = "temp-waiter-id"; // Placeholder

  // Generate order number
  const orderCount = await prisma.order.count();
  const orderNumber = `CF${String(orderCount + 1).padStart(3, '0')}`;

  // Calculate totals
  let subtotal = 0;
  
  const order = await prisma.order.create({
    data: {
      orderNumber,
      tableId,
      waiterId,
      status: 'DRAFT',
      subtotal: 0,
      totalAmount: 0,
      notes,
      items: {
        create: items.map((item: any) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          specialInstructions: item.specialInstructions
        }))
      }
    },
    include: {
      table: true,
      waiter: {
        select: { id: true, name: true }
      },
      items: {
        include: {
          product: true,
          variant: true,
          customizations: {
            include: {
              customizationOption: true
            }
          }
        }
      }
    }
  });

  res.status(201).json({
    success: true,
    data: { order }
  });
}));

/**
 * @route   GET /api/orders
 * @desc    Get orders (with filters)
 * @access  Private
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const { status, tableId, date } = req.query;
  
  const where: any = {};
  
  if (status) where.status = status;
  if (tableId) where.tableId = tableId;
  if (date) {
    const startDate = new Date(date as string);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    
    where.createdAt = {
      gte: startDate,
      lt: endDate
    };
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      table: true,
      waiter: {
        select: { id: true, name: true }
      },
      items: {
        include: {
          product: true,
          variant: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({
    success: true,
    data: { orders }
  });
}));

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status
 * @access  Private
 */
router.put('/:id/status', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = await prisma.order.update({
    where: { id },
    data: { 
      status,
      completedAt: status === 'COMPLETED' ? new Date() : undefined
    }
  });

  res.json({
    success: true,
    data: { order }
  });
}));

export default router;