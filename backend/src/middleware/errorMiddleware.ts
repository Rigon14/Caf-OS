/**
 * Error handling middleware for Express application
 */

import { Request, Response, NextFunction } from 'express';
import logger from '@/utils/logger';

export interface ApiError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

// Custom error class
export class AppError extends Error implements ApiError {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 not found middleware
export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  const error = new AppError(`Not Found - ${req.originalUrl}`, 404);
  next(error);
};

// Global error handler middleware
export const errorHandler = (
  error: ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal Server Error';

  // Log error details
  logger.error(`${req.method} ${req.path} - ${statusCode} - ${message}`, {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    request: {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    },
  });

  // Prisma specific errors
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as any;
    
    switch (prismaError.code) {
      case 'P2002':
        statusCode = 400;
        message = 'Duplicate entry. This resource already exists.';
        break;
      case 'P2025':
        statusCode = 404;
        message = 'Record not found.';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Invalid reference. Related record does not exist.';
        break;
      case 'P2014':
        statusCode = 400;
        message = 'The change would violate a required relation.';
        break;
      default:
        statusCode = 500;
        message = 'Database operation failed.';
    }
  }

  // JWT specific errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token.';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired.';
  }

  // Validation errors
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = `Validation Error: ${error.message}`;
  }

  // Multer errors (file upload)
  if (error.name === 'MulterError') {
    statusCode = 400;
    
    const multerError = error as any;
    switch (multerError.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File too large.';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field.';
        break;
      default:
        message = 'File upload error.';
    }
  }

  // Don't expose stack trace in production
  const response: any = {
    success: false,
    error: {
      message,
      status: statusCode,
    },
  };

  // Include additional error details in development
  if (process.env.NODE_ENV === 'development') {
    response.error.stack = error.stack;
    response.error.name = error.name;
  }

  res.status(statusCode).json(response);
};

// Async error wrapper
export const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default { notFound, errorHandler, AppError, asyncHandler };