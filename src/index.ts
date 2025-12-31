import 'reflect-metadata';
import dotenv from 'dotenv';

// IMPORTANT: Load environment variables BEFORE any other imports
dotenv.config();

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { AppDataSource } from './config/database';
import { errorHandler } from './common/middleware/errorHandler';
import { createRateLimiter } from './common/middleware/rateLimiter';
import { SocketHandler } from './sockets/socket.handler';
import authRoutes from './auth/auth.routes';
import restaurantRoutes from './restaurants/restaurant.routes';
import orderRoutes from './orders/order.routes';
import { authMiddleware } from './common/middleware/auth.middleware';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  }
});

// Configure CORS to allow only specific origins
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:3001'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory (for uploaded files in development)
// In production, these files will be served from S3
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

const socketHandler = new SocketHandler(io);

app.use((req, res, next) => {
  (req as any).io = io;
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/orders', orderRoutes);

app.use(authMiddleware, createRateLimiter());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection established');

    httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) { 

    console.error('Error starting server:', error);
    process.exit(1);
  }
};

startServer();
