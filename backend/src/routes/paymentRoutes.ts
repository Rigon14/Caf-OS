/**
 * Payment processing routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { paymentRateLimiter } from '@/middleware/rateLimiter';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

/**
 * @route   POST /api/payments
 * @desc    Process payment for order
 * @access  Private
 */
router.post('/', paymentRateLimiter, asyncHandler(async (req: Request, res: Response) => {
  const { orderId, method, amount } = req.body;

  const payment = await prisma.payment.create({
    data: {
      orderId,
      method,
      amount,
      status: 'COMPLETED', // In real implementation, this would be PENDING until confirmed
      processedAt: new Date()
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

export default router;