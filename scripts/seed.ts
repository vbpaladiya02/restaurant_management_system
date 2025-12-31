import 'reflect-metadata';
import dotenv from 'dotenv';
import path from 'path';

// Load .env BEFORE importing database config
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { AppDataSource } from '../src/config/database';
import { User, UserRole } from '../src/users/user.entity';
import { Restaurant } from '../src/restaurants/restaurant.entity';
import { MenuItem } from '../src/menu/menu-item.entity';
import bcrypt from 'bcrypt';

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const restaurantRepository = AppDataSource.getRepository(Restaurant);
    const menuItemRepository = AppDataSource.getRepository(MenuItem);

    const hashedPassword = await bcrypt.hash('password123', 10);

    const admin = userRepository.create({
      email: 'admin@restaurant.com',
      password: hashedPassword,
      name: 'Admin User',
      role: UserRole.ADMIN
    });
    await userRepository.save(admin);
    console.log('Created admin user');

    const owner = userRepository.create({
      email: 'owner@restaurant.com',
      password: hashedPassword,
      name: 'Restaurant Owner',
      role: UserRole.RESTAURANT_OWNER
    });
    await userRepository.save(owner);
    console.log('Created restaurant owner');

    const customer = userRepository.create({
      email: 'customer@example.com',
      password: hashedPassword,
      name: 'John Customer',
      role: UserRole.CUSTOMER
    });
    await userRepository.save(customer);
    console.log('Created customer');

    const restaurant1 = restaurantRepository.create({
      name: 'Pizza Palace',
      description: 'Authentic Italian pizza and pasta',
      address: '123 Main Street, New York, NY',
      phone: '+1-555-0101',
      ownerId: owner.id
    });
    await restaurantRepository.save(restaurant1);
    console.log('Created Pizza Palace');

    const restaurant2 = restaurantRepository.create({
      name: 'Burger House',
      description: 'Gourmet burgers and fries',
      address: '456 Oak Avenue, Los Angeles, CA',
      phone: '+1-555-0102',
      ownerId: owner.id
    });
    await restaurantRepository.save(restaurant2);
    console.log('Created Burger House');

    const pizzaItems = [
      { name: 'Margherita Pizza', description: 'Fresh tomatoes, mozzarella, and basil', price: 12.99 },
      { name: 'Pepperoni Pizza', description: 'Classic pepperoni and cheese', price: 14.99 },
      { name: 'Quattro Formaggi', description: 'Four cheese pizza', price: 15.99 },
      { name: 'Pasta Carbonara', description: 'Creamy pasta with bacon', price: 11.99 },
      { name: 'Caesar Salad', description: 'Romaine lettuce with Caesar dressing', price: 8.99 }
    ];

    for (const item of pizzaItems) {
      const menuItem = menuItemRepository.create({
        ...item,
        restaurantId: restaurant1.id,
        available: true
      });
      await menuItemRepository.save(menuItem);
    }
    console.log('Created menu items for Pizza Palace');

    const burgerItems = [
      { name: 'Classic Burger', description: 'Beef patty with lettuce and tomato', price: 9.99 },
      { name: 'Cheeseburger', description: 'Beef patty with cheese', price: 10.99 },
      { name: 'Bacon Burger', description: 'Beef patty with crispy bacon', price: 11.99 },
      { name: 'French Fries', description: 'Crispy golden fries', price: 4.99 },
      { name: 'Onion Rings', description: 'Crispy onion rings', price: 5.99 }
    ];

    for (const item of burgerItems) {
      const menuItem = menuItemRepository.create({
        ...item,
        restaurantId: restaurant2.id,
        available: true
      });
      await menuItemRepository.save(menuItem);
    }
    console.log('Created menu items for Burger House');

    console.log('\nSeed completed successfully!');
    console.log('\nTest accounts:');
    console.log('Admin: admin@restaurant.com / password123');
    console.log('Owner: owner@restaurant.com / password123');
    console.log('Customer: customer@example.com / password123');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
