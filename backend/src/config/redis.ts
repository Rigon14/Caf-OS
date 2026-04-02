/**
 * Redis configuration for caching and session management
 */

import { createClient, RedisClientType } from 'redis';
import logger from '@/utils/logger';

let redisClient: RedisClientType | null = null;

export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    redisClient.on('error', (err) => {
      logger.error('❌ Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('🔄 Redis Client connecting...');
    });

    redisClient.on('ready', () => {
      logger.info('✅ Redis Client ready');
    });

    redisClient.on('end', () => {
      logger.info('📡 Redis Client disconnected');
    });
  }

  return redisClient;
};

export const connectRedis = async (): Promise<void> => {
  try {
    const client = getRedisClient();
    
    if (!client.isOpen) {
      await client.connect();
    }
    
    // Test the connection
    await client.ping();
    logger.info('✅ Redis connection established');
  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    throw error;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.disconnect();
      logger.info('📡 Redis disconnected');
    }
  } catch (error) {
    logger.error('❌ Redis disconnection failed:', error);
  }
};

// Cache utility functions
export const setCache = async (key: string, value: any, expireInSeconds = 3600): Promise<void> => {
  try {
    const client = getRedisClient();
    await client.setEx(key, expireInSeconds, JSON.stringify(value));
  } catch (error) {
    logger.error('❌ Redis SET failed:', error);
  }
};

export const getCache = async (key: string): Promise<any | null> => {
  try {
    const client = getRedisClient();
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.error('❌ Redis GET failed:', error);
    return null;
  }
};

export const deleteCache = async (key: string): Promise<void> => {
  try {
    const client = getRedisClient();
    await client.del(key);
  } catch (error) {
    logger.error('❌ Redis DELETE failed:', error);
  }
};

export const flushCache = async (): Promise<void> => {
  try {
    const client = getRedisClient();
    await client.flushAll();
    logger.info('🗑️ Redis cache flushed');
  } catch (error) {
    logger.error('❌ Redis FLUSH failed:', error);
  }
};

export default getRedisClient;