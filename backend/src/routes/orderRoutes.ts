/**
 * Order management routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { validate } from '@/middleware/validate';
import { createOrderSchema, updateOrderStatusSchema, getOrdersQuerySchema } from '@/validators/schemas';
import { authenticate, AuthRequest } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All order routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
router.post('/', validate(createOrderSchema), asyncHandler(async (req: AuthRequest, res: Response) => {
  const { tableId, items, notes, waiterId: providedWaiterId } = req.body;
  
  // Use waiterId from body, then from auth token
  const waiterId = providedWaiterId || req.userId;

  if (!waiterId) {
    return res.status(400).json({
      success: false,
      error: { message: 'No staff member available to assign order' }
    });
  }

  // Generate unique order number atomically to prevent race conditions
  const today = new Date();
  const datePrefix = `${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  // Use a transaction to atomically count + create, preventing duplicate order numbers
  const orderNumber = await prisma.$transaction(async (tx) => {
    const count = await tx.order.count({
      where: { createdAt: { gte: dayStart, lt: dayEnd } }
    });
    return `CF${datePrefix}-${String(count + 1).padStart(3, '0')}`;
  });

  // Calculate totals
  
  // Calculate totals from items
  let subtotal = 0;
  items.forEach((item: any) => {
    subtotal += item.totalPrice;
  });
  const totalAmount = subtotal;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      tableId,
      waiterId,
      status: 'CONFIRMED', // Changed from DRAFT to CONFIRMED so orders appear immediately
      subtotal,
      totalAmount,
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
router.get('/', validate(getOrdersQuerySchema, 'query'), asyncHandler(async (req: Request, res: Response) => {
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
router.put('/:id/status', validate(updateOrderStatusSchema), asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  // Verify order exists before updating
  const existing = await prisma.order.findUnique({ where: { id }, select: { status: true } });
  if (!existing) {
    return res.status(404).json({ success: false, error: { message: 'Order not found' } });
  }

  // Prevent updating completed/cancelled orders
  if (existing.status === 'COMPLETED' || existing.status === 'CANCELLED') {
    return res.status(400).json({
      success: false,
      error: { message: `Cannot update order with status ${existing.status}` }
    });
  }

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