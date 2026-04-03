/**
 * Joi validation schemas for all API routes
 */

import Joi from 'joi';

// ---- Shared ----
const uuid = Joi.string().uuid();

// ---- Orders ----
export const createOrderSchema = Joi.object({
  tableId: uuid.optional().allow(null),
  waiterId: uuid.optional(),
  notes: Joi.string().max(500).allow('', null).optional(),
  items: Joi.array()
    .min(1)
    .required()
    .items(
      Joi.object({
        productId: uuid.required(),
        variantId: uuid.optional().allow(null),
        quantity: Joi.number().integer().min(1).max(99).required(),
        unitPrice: Joi.number().min(0).max(99999).required(),
        totalPrice: Joi.number().min(0).max(99999).required(),
        specialInstructions: Joi.string().max(200).allow('', null).optional(),
      })
    ),
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('DRAFT', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED')
    .required(),
});

export const getOrdersQuerySchema = Joi.object({
  status: Joi.string()
    .valid('DRAFT', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'CANCELLED')
    .optional(),
  tableId: uuid.optional(),
  date: Joi.date().iso().optional(),
});

// ---- Tables ----
export const updateTableStatusSchema = Joi.object({
  status: Joi.string()
    .valid('AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'OUT_OF_ORDER')
    .required(),
});

// ---- Payments ----
export const createPaymentSchema = Joi.object({
  orderId: uuid.required(),
  method: Joi.string().valid('CASH', 'CARD', 'DIGITAL_WALLET', 'GIFT_CARD').required(),
  amount: Joi.number().positive().max(99999).required(),
});

// ---- Analytics ----
export const popularItemsQuerySchema = Joi.object({
  days: Joi.number().integer().min(1).max(365).default(7),
});

// ---- Auth ----
export const changePinSchema = Joi.object({
  currentPassword: Joi.string().optional(),
  newPinCode: Joi.string()
    .pattern(/^\d{4,6}$/)
    .required()
    .messages({ 'string.pattern.base': 'PIN must be 4-6 digits' }),
});
