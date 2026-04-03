/**
 * Analytics and reporting routes
 */

import express, { Request, Response } from 'express';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { validate } from '@/middleware/validate';
import { popularItemsQuerySchema } from '@/validators/schemas';
import { authenticate, requireRole } from '@/middleware/authMiddleware';
import getPrismaClient from '@/config/database';

const router = express.Router();
const prisma = getPrismaClient();

// All analytics routes require authentication + manager/admin role
router.use(authenticate);
router.use(requireRole('ADMIN', 'MANAGER'));

/**
 * @route   GET /api/analytics/dashboard
 * @desc    Get dashboard analytics for today
 * @access  Private
 */
router.get('/dashboard', asyncHandler(async (req: Request, res: Response) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get today's metrics
  const [totalRevenue, totalOrders, totalCustomers] = await Promise.all([
    prisma.order.aggregate({
      where: {
        status: 'COMPLETED',
        createdAt: { gte: today, lt: tomorrow }
      },
      _sum: { totalAmount: true }
    }),
    prisma.order.count({
      where: {
        createdAt: { gte: today, lt: tomorrow }
      }
    }),
    prisma.order.aggregate({
      where: {
        createdAt: { gte: today, lt: tomorrow }
      },
      _sum: { customerCount: true }
    })
  ]);

  const revenueAmount = totalRevenue._sum.totalAmount ? Number(totalRevenue._sum.totalAmount) : 0;
  const customersCount = totalCustomers._sum.customerCount ? Number(totalCustomers._sum.customerCount) : 0;
  
  const dashboard = {
    today: {
      revenue: revenueAmount,
      orders: totalOrders,
      customers: customersCount,
      averageOrder: totalOrders > 0 ? revenueAmount / totalOrders : 0
    }
  };

  res.json({
    success: true,
    data: dashboard
  });
}));

/**
 * @route   GET /api/analytics/popular-items
 * @desc    Get most popular items
 * @access  Private
 */
router.get('/popular-items', validate(popularItemsQuerySchema, 'query'), asyncHandler(async (req: Request, res: Response) => {
  const { days = 7 } = req.query;
  const daysBack = Number(days);
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  const popularItems = await prisma.orderItem.groupBy({
    by: ['productId'],
    where: {
      order: {
        createdAt: { gte: startDate }
      }
    },
    _sum: {
      quantity: true
    },
    _count: {
      id: true
    },
    orderBy: {
      _sum: {
        quantity: 'desc'
      }
    },
    take: 10
  });

  // Get product details
  const productIds = popularItems.map(item => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true }
  });

  const result = popularItems.map(item => ({
    product: products.find(p => p.id === item.productId),
    totalSold: item._sum.quantity,
    orderCount: item._count.id
  }));

  res.json({
    success: true,
    data: { popularItems: result }
  });
}));

export default router;