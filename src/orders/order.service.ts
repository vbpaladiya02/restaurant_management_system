import { AppDataSource } from '../config/database';
import { Order, OrderStatus, PaymentStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { MenuItem } from '../menu/menu-item.entity';
import { Restaurant } from '../restaurants/restaurant.entity';
import { AppError } from '../common/errors/AppError';

export class OrderService {
  private orderRepository = AppDataSource.getRepository(Order);
  private orderItemRepository = AppDataSource.getRepository(OrderItem);
  private menuItemRepository = AppDataSource.getRepository(MenuItem);
  private restaurantRepository = AppDataSource.getRepository(Restaurant);

  async createOrder(customerId: string, data: {
    restaurantId: string;
    items: Array<{ menuItemId: string; quantity: number }>;
  }) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: data.restaurantId }
    });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (!data.items || data.items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    return await AppDataSource.transaction(async (transactionalEntityManager) => {
      let totalAmount = 0;
      const orderItems: OrderItem[] = [];

      for (const item of data.items) {
        const menuItem = await transactionalEntityManager.findOne(MenuItem, {
          where: { id: item.menuItemId }
        });

        if (!menuItem) {
          throw new AppError(`Menu item ${item.menuItemId} not found`, 404);
        }

        if (!menuItem.available) {
          throw new AppError(`Menu item ${menuItem.name} is not available`, 400);
        }

        if (menuItem.restaurantId !== data.restaurantId) {
          throw new AppError(`Menu item ${menuItem.name} does not belong to this restaurant`, 400);
        }

        const itemTotal = parseFloat(menuItem.price.toString()) * item.quantity;
        totalAmount += itemTotal;

        const orderItem = transactionalEntityManager.create(OrderItem, {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          priceAtOrder: menuItem.price
        });

        orderItems.push(orderItem);
      }

      const order = transactionalEntityManager.create(Order, {
        customerId,
        restaurantId: data.restaurantId,
        totalAmount,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING
      });

      const savedOrder = await transactionalEntityManager.save(Order, order);

      for (const orderItem of orderItems) {
        orderItem.orderId = savedOrder.id;
      }

      await transactionalEntityManager.save(OrderItem, orderItems);

      const paymentResult = await this.simulatePayment();

      savedOrder.paymentStatus = paymentResult ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
      await transactionalEntityManager.save(Order, savedOrder);

      if (!paymentResult) {
        throw new AppError('Payment failed', 400);
      }

      const finalOrder = await transactionalEntityManager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: ['items', 'items.menuItem', 'restaurant', 'customer']
      });

      return finalOrder;
    });
  }

  private async simulatePayment(): Promise<boolean> {
    const delay = Math.floor(Math.random() * 2000) + 1000;
    await new Promise(resolve => setTimeout(resolve, delay));

    return Math.random() > 0.2;
  }

  async getOrderById(id: string, userId: string, userRole: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'items.menuItem', 'restaurant', 'customer']
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (userRole === 'CUSTOMER' && order.customerId !== userId) {
      throw new AppError('You do not have permission to view this order', 403);
    }

    if (userRole === 'RESTAURANT_OWNER') {
      const restaurant = await this.restaurantRepository.findOne({
        where: { id: order.restaurantId }
      });

      if (restaurant?.ownerId !== userId) {
        throw new AppError('You do not have permission to view this order', 403);
      }
    }

    return order;
  }

  async updateOrderStatus(id: string, userId: string, userRole: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['restaurant']
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (userRole !== 'ADMIN' && order.restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to update this order', 403);
    }

    order.status = status;
    return await this.orderRepository.save(order);
  }

  async getCustomerOrders(customerId: string) {
    return await this.orderRepository.find({
      where: { customerId },
      relations: ['items', 'items.menuItem', 'restaurant'],
      order: { createdAt: 'DESC' }
    });
  }

  async getRestaurantOrders(restaurantId: string, userId: string, userRole: string) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId }
    });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (userRole !== 'ADMIN' && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to view these orders', 403);
    }

    return await this.orderRepository.find({
      where: { restaurantId },
      relations: ['items', 'items.menuItem', 'customer'],
      order: { createdAt: 'DESC' }
    });
  }
}
