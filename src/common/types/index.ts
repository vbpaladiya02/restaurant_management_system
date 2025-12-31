import { Request } from 'express';
import { Server } from 'socket.io';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
  io?: Server;
  fileUrl?: string;
}
