/**
 * Request validation middleware using Joi
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Validate request body against a Joi schema.
 * Strips unknown fields and returns all errors at once.
 */
export function validate(schema: Joi.ObjectSchema, target: ValidationTarget = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: error.details.map((d) => d.message),
        },
      });
    }

    req[target] = value; // Use sanitized data
    next();
  };
}
