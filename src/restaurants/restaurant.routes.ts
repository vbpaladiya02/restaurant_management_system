import { Router } from 'express';
import { RestaurantController } from './restaurant.controller';
import { authMiddleware, roleGuard } from '../common/middleware/auth.middleware';
import { UserRole } from '../users/user.entity';
import { publicRateLimiter } from '../common/middleware/rateLimiter';
import menuRoutes from '../menu/menu.routes';

const router = Router();
const restaurantController = new RestaurantController();

router.post('/', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), restaurantController.createRestaurant);
router.get('/', publicRateLimiter, restaurantController.getAllRestaurants);
router.get('/:id', publicRateLimiter, restaurantController.getRestaurant);
router.put('/:id', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), restaurantController.updateRestaurant);
router.delete('/:id', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), restaurantController.deleteRestaurant);

router.use('/:restaurantId/menu', menuRoutes);

export default router;
