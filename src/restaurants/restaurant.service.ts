import { AppDataSource } from '../config/database';
import { Restaurant } from './restaurant.entity';
import { AppError } from '../common/errors/AppError';
import { UserRole } from '../users/user.entity';

export class RestaurantService {
  private restaurantRepository = AppDataSource.getRepository(Restaurant);

  async createRestaurant(data: {
    name: string;
    description: string;
    address: string;
    phone?: string;
    ownerId: string;
  }) {
    const restaurant = this.restaurantRepository.create(data);
    return await this.restaurantRepository.save(restaurant);
  }

  async getRestaurantById(id: string) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
      relations: ['owner']
    });

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    return restaurant;
  }

  async getAllRestaurants() {
    return await this.restaurantRepository.find({
      relations: ['owner']
    });
  }

  async updateRestaurant(id: string, userId: string, userRole: UserRole, data: Partial<Restaurant>) {
    const restaurant = await this.getRestaurantById(id);

    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to update this restaurant', 403);
    }

    Object.assign(restaurant, data);
    return await this.restaurantRepository.save(restaurant);
  }

  async deleteRestaurant(id: string, userId: string, userRole: UserRole) {
    const restaurant = await this.getRestaurantById(id);

    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new AppError('You do not have permission to delete this restaurant', 403);
    }

    await this.restaurantRepository.remove(restaurant);
  }
}
