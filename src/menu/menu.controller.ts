import { Request, Response } from 'express';
import { MenuService } from './menu.service';
import { asyncHandler } from '../common/middleware/asyncHandler';

export class MenuController {
  private menuService = new MenuService();

  createMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const { restaurantId } = req.params;
    const { name, description, price } = req.body;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;
    const imageUrl = (req as any).fileUrl;

    if (!name || !description || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, and price are required',
        details: {}
      });
    }

    const menuItem = await this.menuService.createMenuItem(restaurantId, userId, userRole, {
      name,
      description,
      price: parseFloat(price),
      imageUrl
    });

    res.status(201).json({
      success: true,
      data: menuItem
    });
  });

  getMenu = asyncHandler(async (req: Request, res: Response) => {
    const { restaurantId } = req.params;
    const menuItems = await this.menuService.getMenuByRestaurantId(restaurantId);

    res.json({
      success: true,
      data: menuItems
    });
  });

  updateMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;
    const imageUrl = (req as any).fileUrl;

    const updateData = { ...req.body };
    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    const menuItem = await this.menuService.updateMenuItem(id, userId, userRole, updateData);

    res.json({
      success: true,
      data: menuItem
    });
  });

  deleteMenuItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    await this.menuService.deleteMenuItem(id, userId, userRole);

    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  });
}
