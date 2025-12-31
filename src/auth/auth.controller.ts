import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { asyncHandler } from '../common/middleware/asyncHandler';
import { UserRole } from '../users/user.entity';

export class AuthController {
  private authService = new AuthService();

  register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, name, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and name are required',
        details: {}
      });
    }

    const user = await this.authService.register(email, password, name, role || UserRole.CUSTOMER);

    res.status(201).json({
      success: true,
      data: user
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        details: {}
      });
    }

    const result = await this.authService.login(email, password);

    res.json({
      success: true,
      data: result
    });
  });

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
        details: {}
      });
    }

    const result = await this.authService.refreshToken(refreshToken);

    res.json({
      success: true,
      data: result
    });
  });

  getMe = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const user = await this.authService.getUserById(userId);

    res.json({
      success: true,
      data: user
    });
  });
}
