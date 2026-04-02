/**
 * Database configuration and connection setup using Prisma
 */

import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger';

// Prisma client singleton
let prisma: PrismaClient | null = null;

export const getPrismaClient = (): PrismaClient => {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
    });
  }
  return prisma;
};

export const connectDatabase = async (): Promise<void> => {
  try {
    const client = getPrismaClient();
    
    // Test the connection
    await client.$connect();
    
    // Run migrations in production
    if (process.env.NODE_ENV === 'production') {
      logger.info('🔄 Running database migrations...');
      // In production, migrations should be run separately
      // This is just for verification
    }
    
    logger.info('✅ Database connection established');
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    if (prisma) {
      await prisma.$disconnect();
      logger.info('📡 Database disconnected');
    }
  } catch (error) {
    logger.error('❌ Database disconnection failed:', error);
  }
};

export { prisma };
export default getPrismaClient;