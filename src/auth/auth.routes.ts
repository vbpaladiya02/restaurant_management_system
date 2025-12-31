import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authMiddleware } from '../common/middleware/auth.middleware';
import { authRateLimiter } from '../common/middleware/rateLimiter';

const router = Router();
const authController = new AuthController();

// Apply strict rate limiting to authentication endpoints to prevent brute force attacks
router.post('/register', authRateLimiter, authController.register);
router.post('/login', authRateLimiter, authController.login);
router.post('/refresh', authRateLimiter, authController.refreshToken);
router.get('/me', authMiddleware, authController.getMe);

export default router;
