import { AppDataSource } from '../config/database';
import { MenuItem } from './menu-item.entity';
import { Restaurant } from '../restaurants/restaurant.entity';
import { AppError } from '../common/errors/AppError';
import { UserRole } from '../users/user.entity';
import { redis } from '../config/redis';

export class MenuService {
  private menuItemRepository = AppDataSource.getRepository(MenuItem);
  private restaurantRepository = AppDataSource.getRepository(Restaurant);

  async createMenuItem(restaurantId: string, userId: string, userRole: UserRole, data: {
    name: string;
    description: string;
    price: number;
    imageUrl?: string;
  }) {
    const restaurant = await this.restaurantRepository.findOne({ where: { id: restaurantId } });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to add menu items to this restaurant', 403);
    }

    const menuItem = this.menuItemRepository.create({
      ...data,
      restaurantId
    });

    const savedItem = await this.menuItemRepository.save(menuItem);

    await redis.del(`menu:${restaurantId}`);

    return savedItem;
  }

  async getMenuByRestaurantId(restaurantId: string) {
    const cacheKey = `menu:${restaurantId}`;
    const cached = await redis.getJSON<MenuItem[]>(cacheKey);

    if (cached) {
      return cached;
    }

    const menuItems = await this.menuItemRepository.find({
      where: { restaurantId },
      order: { createdAt: 'DESC' }
    });

    await redis.setJSON(cacheKey, menuItems, 300);

    return menuItems;
  }

  async getMenuItemById(id: string) {
    const menuItem = await this.menuItemRepository.findOne({ where: { id } });

    if (!menuItem) {
      throw new AppError('Menu item not found', 404);
    }

    return menuItem;
  }

  async updateMenuItem(id: string, userId: string, userRole: UserRole, data: Partial<MenuItem>) {
    const menuItem = await this.getMenuItemById(id);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: menuItem.restaurantId }
    });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to update this menu item', 403);
    }

    Object.assign(menuItem, data);
    const updated = await this.menuItemRepository.save(menuItem);

    await redis.del(`menu:${menuItem.restaurantId}`);

    return updated;
  }

  async deleteMenuItem(id: string, userId: string, userRole: UserRole) {
    const menuItem = await this.getMenuItemById(id);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: menuItem.restaurantId }
    });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to delete this menu item', 403);
    }

    await this.menuItemRepository.remove(menuItem);
    await redis.del(`menu:${menuItem.restaurantId}`);
  }
}
