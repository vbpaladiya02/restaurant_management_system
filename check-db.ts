import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();

import { AppDataSource } from './src/config/database';

async function checkDatabase() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Connected to database\n');

    const userCount = await AppDataSource.query('SELECT COUNT(*) FROM users');
    const restaurantCount = await AppDataSource.query('SELECT COUNT(*) FROM restaurants');
    const menuItemCount = await AppDataSource.query('SELECT COUNT(*) FROM menu_items');

    console.log('📊 Database Status:');
    console.log(`   Users: ${userCount[0].count}`);
    console.log(`   Restaurants: ${restaurantCount[0].count}`);
    console.log(`   Menu Items: ${menuItemCount[0].count}`);

    if (userCount[0].count === '0') {
      console.log('\n⚠️  Database is empty. Run: npm run seed');
    } else {
      console.log('\n✅ Database has data!');
    }

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkDatabase();
