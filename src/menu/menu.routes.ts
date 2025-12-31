import { Router } from 'express';
import { MenuController } from './menu.controller';
import { authMiddleware, roleGuard } from '../common/middleware/auth.middleware';
import { UserRole } from '../users/user.entity';
import { uploadMiddleware } from '../common/middleware/upload.middleware';
import { publicRateLimiter } from '../common/middleware/rateLimiter';

const router = Router({ mergeParams: true });
const menuController = new MenuController();

router.post('/', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), uploadMiddleware, menuController.createMenuItem);
router.get('/', publicRateLimiter, menuController.getMenu);
router.put('/:id', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), uploadMiddleware, menuController.updateMenuItem);
router.delete('/:id', authMiddleware, roleGuard(UserRole.RESTAURANT_OWNER, UserRole.ADMIN), menuController.deleteMenuItem);

export default router;
