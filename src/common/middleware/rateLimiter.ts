import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { rawRedis } from '../../config/redis';

// Rate limiter for authenticated routes
export const createRateLimiter = () => {
  return rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '60000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    message: {
      success: false,
      message: 'Too many requests, please try again later',
      details: {}
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      sendCommand: (...args: any[]) => (rawRedis as any).call(...args),
    }),
    keyGenerator: (req) => {
      return (req as any).user?.userId || req.ip || 'anonymous';
    }
  });
};

// Stricter rate limiter for authentication endpoints (login, register)
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes per IP
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again after 15 minutes',
    details: {}
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: any[]) => (rawRedis as any).call(...args),
  }),
  keyGenerator: (req) => {
    // Use IP address for rate limiting to prevent brute force attacks
    return `auth:${req.ip}`;
  }
});

// Rate limiter for public endpoints (browsing restaurants, menus)
export const publicRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  message: {
    success: false,
    message: 'Too many requests, please slow down',
    details: {}
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args: any[]) => (rawRedis as any).call(...args),
  }),
  keyGenerator: (req) => {
    return `public:${req.ip}`;
  }
});
