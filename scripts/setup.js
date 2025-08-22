const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const setupDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin user exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      // Create admin user
      const adminUser = new User({
        username: 'admin',
        email: 'admin@lucid.com',
        password: 'Admin123!',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        isActive: true,
        isEmailVerified: true
      });

      await adminUser.save();
      console.log('✅ Admin user created successfully!');
      console.log('Email: admin@lucid.com');
      console.log('Password: Admin123!');
    } else {
      console.log('✅ Admin user already exists');
    }

    // Create test user
    const testUserExists = await User.findOne({ email: 'test@lucid.com' });
    
    if (!testUserExists) {
      const testUser = new User({
        username: 'testuser',
        email: 'test@lucid.com',
        password: 'Test123!',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        isActive: true,
        isEmailVerified: true
      });

      await testUser.save();
      console.log('✅ Test user created successfully!');
      console.log('Email: test@lucid.com');
      console.log('Password: Test123!');
    } else {
      console.log('✅ Test user already exists');
    }

    console.log('\n🎉 Database setup completed!');
    console.log('\nYou can now:');
    console.log('1. Start the server: npm run dev');
    console.log('2. Test the API endpoints');
    console.log('3. Use the admin credentials to access protected routes');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

setupDatabase(); 