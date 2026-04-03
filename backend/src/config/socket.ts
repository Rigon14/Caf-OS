/**
 * Socket.IO configuration for real-time communication
 */

import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from '@/utils/logger';
import { getRedisClient } from './redis';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

// Active connections by user ID
const activeConnections = new Map<string, AuthenticatedSocket[]>();

export const initializeSocketIO = (io: SocketIOServer): void => {
  
  // Authentication middleware for Socket.IO
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        // In development, allow unauthenticated connections for testing
        if (process.env.NODE_ENV === 'development') {
          logger.info('⚠️  Socket connected without token (development mode)');
          return next();
        }
        return next(new Error('Authentication token required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      socket.userId = decoded.userId || decoded.sub;
      socket.userRole = decoded.role || 'guest';
      
      logger.info(`🔌 Socket authenticated for user: ${socket.userId} (${socket.userRole})`);
      next();
    } catch (error: any) {
      // In development, log but allow connection
      if (process.env.NODE_ENV === 'development') {
        logger.warn(`⚠️  Socket auth failed (development mode): ${error.message}`);
        return next();
      }
      logger.error('❌ Socket authentication failed:', error);
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`✅ User connected: ${socket.userId} (${socket.userRole})`);
    
    // Store connection
    if (socket.userId) {
      const userConnections = activeConnections.get(socket.userId) || [];
      userConnections.push(socket);
      activeConnections.set(socket.userId, userConnections);
    }

    // Join role-based rooms
    if (socket.userRole) {
      socket.join(socket.userRole.toLowerCase());
      socket.join(`user_${socket.userId}`);
    }

    // Handle order-related events
    socket.on('join_kitchen', () => {
      socket.join('kitchen');
      logger.info(`👨‍🍳 User ${socket.userId} joined kitchen room`);
    });

    socket.on('join_table', (tableId: string) => {
      socket.join(`table_${tableId}`);
      logger.info(`🪑 User ${socket.userId} joined table ${tableId} room`);
    });

    socket.on('leave_table', (tableId: string) => {
      socket.leave(`table_${tableId}`);
      logger.info(`🚪 User ${socket.userId} left table ${tableId} room`);
    });

    // Order status updates
    socket.on('order_status_update', async (data: { orderId: string; status: string; itemId?: string }) => {
      try {
        logger.info(`📋 Order status update: ${data.orderId} -> ${data.status}`);
        
        // Broadcast to relevant users (waiters, kitchen staff, managers)
        io.to('waiter').to('barista').to('manager').emit('order_updated', {
          orderId: data.orderId,
          status: data.status,
          itemId: data.itemId,
          timestamp: new Date().toISOString(),
          updatedBy: socket.userId
        });

        // Cache the update in Redis for offline sync
        const redisClient = getRedisClient();
        await redisClient.lPush('order_updates', JSON.stringify({
          orderId: data.orderId,
          status: data.status,
          itemId: data.itemId,
          timestamp: new Date().toISOString(),
          updatedBy: socket.userId
        }));

      } catch (error) {
        logger.error('❌ Error handling order status update:', error);
        socket.emit('error', { message: 'Failed to update order status' });
      }
    });

    // Table status updates
    socket.on('table_status_update', (data: { tableId: string; status: string; partySize?: number }) => {
      logger.info(`🪑 Table status update: ${data.tableId} -> ${data.status}`);
      
      io.emit('table_updated', {
        tableId: data.tableId,
        status: data.status,
        partySize: data.partySize,
        timestamp: new Date().toISOString(),
        updatedBy: socket.userId
      });
    });

    // Kitchen notifications
    socket.on('order_ready', (data: { orderId: string; tableNumber: string; items: string[] }) => {
      logger.info(`🍽️ Order ready: ${data.orderId} for table ${data.tableNumber}`);
      
      // Notify waiters
      io.to('waiter').emit('order_ready_notification', {
        orderId: data.orderId,
        tableNumber: data.tableNumber,
        items: data.items,
        timestamp: new Date().toISOString()
      });
    });

    // Staff notifications
    socket.on('staff_notification', (data: { targetRole: string; message: string; priority: 'low' | 'normal' | 'high' | 'urgent' }) => {
      logger.info(`📢 Staff notification to ${data.targetRole}: ${data.message}`);
      
      io.to(data.targetRole.toLowerCase()).emit('notification', {
        message: data.message,
        priority: data.priority,
        from: socket.userId,
        timestamp: new Date().toISOString()
      });
    });

    // Inventory alerts
    socket.on('inventory_alert', (data: { itemId: string; itemName: string; currentStock: number; minimumStock: number }) => {
      logger.info(`📦 Inventory alert: ${data.itemName} low stock`);
      
      // Notify managers and possibly waiters
      io.to('manager').to('admin').emit('inventory_alert', {
        itemId: data.itemId,
        itemName: data.itemName,
        currentStock: data.currentStock,
        minimumStock: data.minimumStock,
        timestamp: new Date().toISOString()
      });
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      logger.info(`🔌 User disconnected: ${socket.userId} (${reason})`);
      
      // Remove from active connections
      if (socket.userId) {
        const userConnections = activeConnections.get(socket.userId) || [];
        const updatedConnections = userConnections.filter(conn => conn.id !== socket.id);
        
        if (updatedConnections.length === 0) {
          activeConnections.delete(socket.userId);
        } else {
          activeConnections.set(socket.userId, updatedConnections);
        }
      }
    });

    // Heartbeat to maintain connection
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date().toISOString() });
    });
  });

  // Helper function to get active connections count
  const getActiveConnectionsCount = () => activeConnections.size;

  // Helper function to emit to specific user
  const emitToUser = (userId: string, event: string, data: any) => {
    const userConnections = activeConnections.get(userId);
    if (userConnections) {
      userConnections.forEach(socket => {
        socket.emit(event, data);
      });
    }
  };

  // Helper function to emit to role
  const emitToRole = (role: string, event: string, data: any) => {
    io.to(role.toLowerCase()).emit(event, data);
  };

  // Expose helper functions
  (io as any).cafeos = {
    getActiveConnectionsCount,
    emitToUser,
    emitToRole,
    activeConnections
  };

  logger.info('🔌 Socket.IO initialized successfully');
};

export default initializeSocketIO;