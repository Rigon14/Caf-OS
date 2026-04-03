/**
 * Rate limiting middleware to prevent abuse and spam
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import logger from '@/utils/logger';

// Default rate limit configuration
export const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '10000'), // 100 requests per window
  message: {
    error: {
      message: 'Too many requests from this IP, please try again later.',
      status: 429,
      retryAfter: Math.ceil(parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000)
    }
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req: Request, res: Response) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip} on ${req.path}`);
    res.status(429).json({
      error: {
        message: 'Too many requests from this IP, please try again later.',
        status: 429,
        retryAfter: Math.ceil(parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000)
      }
    });
  },
});

// Strict rate limiter for authentication endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts per window
  message: {
    error: {
      message: 'Too many login attempts, please try again later.',
      status: 429,
      retryAfter: 900 // 15 minutes
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req: Request, res: Response) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: {
        message: 'Too many login attempts, please try again later.',
        status: 429,
        retryAfter: 900
      }
    });
  },
});

// Lenient rate limiter for order creation (higher limits during rush hours)
export const orderRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 orders per minute per IP
  message: {
    error: {
      message: 'Too many order requests, please slow down.',
      status: 429,
      retryAfter: 60
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Payment processing rate limiter (very strict)
export const paymentRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // 3 payment attempts per minute
  message: {
    error: {
      message: 'Too many payment attempts, please wait before retrying.',
      status: 429,
      retryAfter: 60
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req: Request, res: Response) => {
    logger.warn(`Payment rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: {
        message: 'Too many payment attempts, please wait before retrying.',
        status: 429,
        retryAfter: 60
      }
    });
  },
});

export default rateLimiter;