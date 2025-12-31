import { Request, Response } from 'express';
import { RestaurantService } from './restaurant.service';
import { asyncHandler } from '../common/middleware/asyncHandler';

export class RestaurantController {
  private restaurantService = new RestaurantService();

  createRestaurant = asyncHandler(async (req: Request, res: Response) => {
    const { name, description, address, phone } = req.body;
    const userId = (req as any).user.userId;

    if (!name || !description || !address) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, and address are required',
        details: {}
      });
    }

    const restaurant = await this.restaurantService.createRestaurant({
      name,
      description,
      address,
      phone,
      ownerId: userId
    });

    res.status(201).json({
      success: true,
      data: restaurant
    });
  });

  getRestaurant = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const restaurant = await this.restaurantService.getRestaurantById(id);

    res.json({
      success: true,
      data: restaurant
    });
  });

  getAllRestaurants = asyncHandler(async (req: Request, res: Response) => {
    const restaurants = await this.restaurantService.getAllRestaurants();

    res.json({
      success: true,
      data: restaurants
    });
  });

  updateRestaurant = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    const restaurant = await this.restaurantService.updateRestaurant(id, userId, userRole, req.body);

    res.json({
      success: true,
      data: restaurant
    });
  });

  deleteRestaurant = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const userRole = (req as any).user.role;

    await this.restaurantService.deleteRestaurant(id, userId, userRole);

    res.json({
      success: true,
      message: 'Restaurant deleted successfully'
    });
  });
}
