import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { Order } from '../orders/order.entity';
import { Restaurant } from '../restaurants/restaurant.entity';
import { UserRole } from '../users/user.entity';

export class SocketHandler {
  private io: Server;
  private orderRepository = AppDataSource.getRepository(Order);
  private restaurantRepository = AppDataSource.getRepository(Restaurant);

  constructor(io: Server) {
    this.io = io;
    this.setupMiddleware();
    this.setupEventHandlers();
  }

  private setupMiddleware() {
    this.io.use((socket, next) => {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        (socket as any).user = decoded;
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });
  }

  private async canAccessOrder(userId: string, userRole: string, orderId: string): Promise<boolean> {
    try {
      // Admin can access all orders
      if (userRole === UserRole.ADMIN) {
        return true;
      }

      const order = await this.orderRepository.findOne({
        where: { id: orderId },
        relations: ['restaurant']
      });

      if (!order) {
        return false;
      }

      // Customer can only access their own orders
      if (userRole === UserRole.CUSTOMER) {
        return order.customerId === userId;
      }

      // Restaurant owner can only access orders for their restaurants
      if (userRole === UserRole.RESTAURANT_OWNER) {
        const restaurant = await this.restaurantRepository.findOne({
          where: { id: order.restaurantId }
        });
        return restaurant?.ownerId === userId;
      }

      return false;
    } catch (error) {
      console.error('Error checking order access:', error);
      return false;
    }
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      const user = (socket as any).user;
      console.log(`User connected: ${user.userId} (${user.role})`);

      socket.on('joinOrderRoom', async (orderId: string) => {
        // Validate orderId format (should be UUID)
        if (!orderId || typeof orderId !== 'string') {
          socket.emit('error', { message: 'Invalid order ID' });
          return;
        }

        // Check if user has permission to access this order
        const hasAccess = await this.canAccessOrder(user.userId, user.role, orderId);

        if (!hasAccess) {
          socket.emit('error', { message: 'You do not have permission to access this order' });
          console.log(`User ${user.userId} denied access to order room: order_${orderId}`);
          return;
        }

        socket.join(`order_${orderId}`);
        socket.emit('joinedOrderRoom', { orderId });
        console.log(`User ${user.userId} joined order room: order_${orderId}`);
      });

      socket.on('leaveOrderRoom', (orderId: string) => {
        socket.leave(`order_${orderId}`);
        socket.emit('leftOrderRoom', { orderId });
        console.log(`User ${user.userId} left order room: order_${orderId}`);
      });

      socket.on('disconnect', () => {
        console.log(`User disconnected: ${user.userId}`);
      });
    });
  }

  getIO() {
    return this.io;
  }
}
