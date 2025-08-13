import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quickkart';

const products = [
  {
    name: 'QuickKart Backpack',
    brand: 'Quick',
    category: 'Bags',
    description: 'Durable backpack with multiple compartments',
    images: ['/uploads/sample-backpack.png'],
    price: 39.99,
    countInStock: 25
  },
  {
    name: 'Noise Cancelling Headphones',
    brand: 'QK Audio',
    category: 'Electronics',
    description: 'Immersive sound and comfort for long use',
    images: ['/uploads/sample-headphones.png'],
    price: 89.99,
    countInStock: 40
  }
];

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    await User.deleteMany();
    await Product.deleteMany();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@quickkart.dev',
      password: 'Admin@123',
      isAdmin: true
    });

    await User.create({
      name: 'Demo User',
      email: 'demo@quickkart.dev',
      password: 'Demo@123'
    });

    await Product.insertMany(products);
    console.log('Seeded successfully');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}
run();
