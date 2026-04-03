/**
 * Payment processing routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { paymentRateLimiter } from '@/middleware/rateLimiter';
import { validate } from '@/middleware/validate';
import { createPaymentSchema } from '@/validators/schemas';
import { authenticate } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All payment routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/payments
 * @desc    Process payment for order
 * @access  Private
 */
router.post('/', paymentRateLimiter, validate(createPaymentSchema), asyncHandler(async (req: Request, res: Response) => {
  const { orderId, method, amount } = req.body;

  // Verify order exists
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, status: true } });
  if (!order) {
    return res.status(404).json({ success: false, error: { message: 'Order not found' } });
  }

  const payment = await prisma.payment.create({
    data: {
      orderId,
      method,
      amount,
      status: method === 'CASH' ? 'COMPLETED' : 'PENDING',
      processedAt: method === 'CASH' ? new Date() : undefined,
    }
  });

  res.status(201).json({
    success: true,
    data: { payment }
  });
}));

/**
 * @route   GET /api/payments/order/:orderId
 * @desc    Get payments for specific order
 * @access  Private
 */
router.get('/order/:orderId', asyncHandler(async (req: Request, res: Response) => {
  const { orderId } = req.params;

  const payments = await prisma.payment.findMany({
    where: { orderId },
    orderBy: { processedAt: 'desc' }
  });

  res.json({
    success: true,
    data: { payments }
  });
}));


/** * @route   GET /api/payments/:paymentId
 * @desc    Get payment details by ID
 * @access  Private
 */
router.get('/:paymentId', asyncHandler(async (req: Request, res: Response) => {
  const { paymentId } = req.params;

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId }
  });

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found'
    });
  }

  res.json({
    success: true,
    data: { payment }
  });
}));


/** * @route   DELETE /api/payments/:paymentId
 * @desc    Cancel a payment (soft delete)
 * @access  Private
 */
router.delete('/:paymentId', asyncHandler(async (req: Request, res: Response) => {
  const { paymentId } = req.params; 

  const existingPayment = await prisma.payment.findUnique({
    where: { id: paymentId }
  });

  if (!existingPayment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found'
    });
  }

  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: existingPayment.status === 'COMPLETED' ? 'REFUNDED' : 'FAILED'
    }
  });

  res.json({
    success: true,
    message: 'Payment cancelled successfully'
  });
}));


router.get('/analytics/daily-revenue' , asyncHandler(async(req:Request , res:Response)=>{
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const dailyRevenue = await prisma.payment.aggregate({
    _sum: {
      amount: true
    },
    where: {
      status: 'COMPLETED',
      processedAt: {
        gte: startOfDay,
        lt: endOfDay
      }
    } 
  })
 
  
  res.json({
    success: true,
    data: {
      dailyRevenue: dailyRevenue._sum.amount
    }
  })
}))



export default router;