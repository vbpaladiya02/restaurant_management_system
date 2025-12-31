import { Request, Response } from 'express';
import { OrderService } from './order.service';
import { asyncHandler } from '../common/middleware/asyncHandler';
import { OrderStatus } from './order.entity';

export class OrderController {
  private orderService = new OrderService();

  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const { restaurantId, items } = req.body;
    const customerId = (req as any).user.userId;

    if (!restaurantId || !items) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID and items are required',
        details: {}
      });
    }

    const order = await this.orderService.createOrder(customerId, {
      restaurantId,
      items
    });

    res.status(201).json({
      success: true,
      data: order
    });
  });

  getOrder = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    const order = await this.orderService.getOrderById(id, userId, userRole);

    res.json({
      success: true,
      data: order
    });
  });

  updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required',
        details: {}
      });
    }

    const order = await this.orderService.updateOrderStatus(id, userId, userRole, status);

    const io = (req as any).io;
    if (io) {
      io.to(`order_${id}`).emit('orderStatusUpdate', {
        orderId: id,
        status: order.status
      });
    }

    res.json({
      success: true,
      data: order
    });
  });

  getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const customerId = (req as any).user.userId;
    const orders = await this.orderService.getCustomerOrders(customerId);

    res.json({
      success: true,
      data: orders
    });
  });

  getRestaurantOrders = asyncHandler(async (req: Request, res: Response) => {
    const { restaurantId } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    const orders = await this.orderService.getRestaurantOrders(restaurantId, userId, userRole);

    res.json({
      success: true,
      data: orders
    });
  });
}
