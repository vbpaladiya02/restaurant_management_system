import { Router } from 'express';
import { OrderController } from './order.controller';
import { authMiddleware, roleGuard } from '../common/middleware/auth.middleware';
import { UserRole } from '../users/user.entity';

const router = Router();
const orderController = new OrderController();

router.post('/', authMiddleware, roleGuard(UserRole.CUSTOMER), orderController.createOrder);
router.get('/my-orders', authMiddleware, roleGuard(UserRole.CUSTOMER), orderController.getMyOrders);
router.get('/restaurant/:restaurantId', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), orderController.getRestaurantOrders);
router.get('/:id', authMiddleware, orderController.getOrder);
router.put('/:id/status', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), orderController.updateOrderStatus);

export default router;
