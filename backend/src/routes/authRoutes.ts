/**
 * Authentication routes and JWT handling
 */

import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { asyncHandler } from '@/middleware/errorMiddleware';
import { authRateLimiter } from '@/middleware/rateLimiter';
import logger from '@/utils/logger';
import getPrismaClient from '@/config/database';
import { setCache, deleteCache } from '@/config/redis';

const router = express.Router();
const prisma = getPrismaClient();

// Validation rules
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('pinCode').isLength({ min: 4, max: 6 }).isNumeric().withMessage('PIN code must be 4-6 digits')
];

const changePasswordValidation = [
  body('currentPassword').isLength({ min: 6 }).withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
];

// Generate JWT tokens
const generateTokens = (userId: string, role: string) => {
  const jwtSecret = process.env.JWT_SECRET!;
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET!;
  
  const accessToken = jwt.sign(
    { userId, role },
    jwtSecret,
    { expiresIn: 3600 } // 1 hour in seconds
  );

  const refreshToken = jwt.sign(
    { userId, role, type: 'refresh' },
    jwtRefreshSecret,
    { expiresIn: 604800 } // 7 days in seconds
  );

  return { accessToken, refreshToken };
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and get token (supports both email+password and PIN)
 * @access  Public
 */
router.post('/login', authRateLimiter, loginValidation, asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: errors.array()
      }
    });
  }

  const { email, pinCode, password } = req.body;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      pinCode: true,
      isActive: true
    }
  });

  if (!user || !user.isActive) {
    logger.warn(`Failed login attempt for email: ${email} from IP: ${req.ip}`);
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid credentials' }
    });
  }

  // Validate PIN code for quick tablet login
  if (pinCode) {
    if (!user.pinCode || user.pinCode !== pinCode) {
      logger.warn(`Failed PIN login for user: ${user.id} from IP: ${req.ip}`);
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid PIN code' }
      });
    }
  }
  // TODO: Add password validation when implementing full web authentication
  else if (password) {
    // For now, just accept any password - implement proper password hashing later
    logger.info('Password authentication not yet implemented, using PIN flow');
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  // Cache user session in Redis
  await setCache(`user_session:${user.id}`, {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    loginTime: new Date().toISOString(),
    ip: req.ip
  }, 7 * 24 * 60 * 60); // 7 days

  logger.info(`User login successful: ${user.email} (${user.role}) from IP: ${req.ip}`);

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      tokens: {
        accessToken,
        refreshToken
      }
    }
  });
}));

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post('/refresh', asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      error: { message: 'Refresh token required' }
    });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any;
    
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, role: true, isActive: true }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: { message: 'User not found or inactive' }
      });
    }

    // Generate new tokens
    const tokens = generateTokens(user.id, user.role);

    res.json({
      success: true,
      data: { tokens }
    });

  } catch (error) {
    logger.warn(`Failed refresh token attempt from IP: ${req.ip}`);
    res.status(401).json({
      success: false,
      error: { message: 'Invalid refresh token' }
    });
  }
}));

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user and invalidate session
 * @access  Private
 */
router.post('/logout', asyncHandler(async (req: Request, res: Response) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      
      // Remove user session from cache
      await deleteCache(`user_session:${decoded.userId}`);
      
      logger.info(`User logout: ${decoded.userId} from IP: ${req.ip}`);
    } catch (error) {
      // Token already invalid, but still proceed with logout
    }
  }

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
}));

/**
 * @route   POST /api/auth/change-pin
 * @desc    Change user's PIN code
 * @access  Private
 */
router.post('/change-pin', changePasswordValidation, asyncHandler(async (req: Request, res: Response) => {
  // TODO: Implement authentication middleware to get userId
  // For now, we'll get it from the token
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication required' }
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const { currentPassword, newPinCode } = req.body;

    // Validate new PIN
    if (!newPinCode || newPinCode.length < 4 || newPinCode.length > 6 || !/^\d+$/.test(newPinCode)) {
      return res.status(400).json({
        success: false,
        error: { message: 'PIN must be 4-6 digits' }
      });
    }

    // Update PIN in database
    await prisma.user.update({
      where: { id: decoded.userId },
      data: { pinCode: newPinCode }
    });

    logger.info(`PIN changed for user: ${decoded.userId}`);

    res.json({
      success: true,
      message: 'PIN updated successfully'
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid token' }
    });
  }
}));

/**
 * @route   GET /api/auth/me
 * @desc    Get current user information
 * @access  Private
 */
router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication required' }
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: { message: 'User not found or inactive' }
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid token' }
    });
  }
}));

export default router;