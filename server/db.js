import mongoose from 'mongoose';
import { User } from './models/User.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/spendwise';

export const initDb = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB at:', MONGODB_URI);

    // Auto seed a default user demo@example.com / password123
    const demoEmail = 'demo@example.com';
    const demoUser = await User.findOne({ email: demoEmail });

    if (!demoUser) {
      console.log('Seeding MongoDB database with default demo user...');
      const createdUser = await User.create({
        name: 'Alex Morgan',
        email: demoEmail,
        password: 'password123',
        monthlySalary: 5000,
        monthlyBudget: 2000,
        budgetAlertThreshold: 80,
        budgetAlertsEnabled: true
      });
      console.log('Seeded demo user with ID:', createdUser._id);
    }
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    throw err;
  }
};
