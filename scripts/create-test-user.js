const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const createTestUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if test user already exists
    const existingUser = await User.findById('507f1f77bcf86cd799439011');
    
    if (!existingUser) {
      // Create test user
      const testUser = new User({
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@intuition.com',
        password: 'Test123!',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        isActive: true,
        isEmailVerified: true
      });

      await testUser.save();
      console.log('✅ Test user created successfully!');
      console.log('User ID: 507f1f77bcf86cd799439011');
      console.log('Email: test@intuition.com');
    } else {
      console.log('✅ Test user already exists');
    }

    // Create second test user for responses
    const existingUser2 = await User.findById('507f1f77bcf86cd799439012');
    
    if (!existingUser2) {
      const testUser2 = new User({
        _id: '507f1f77bcf86cd799439012',
        username: 'responder',
        email: 'responder@intuition.com',
        password: 'Test123!',
        firstName: 'Response',
        lastName: 'User',
        role: 'user',
        isActive: true,
        isEmailVerified: true
      });

      await testUser2.save();
      console.log('✅ Response test user created successfully!');
      console.log('User ID: 507f1f77bcf86cd799439012');
      console.log('Email: responder@intuition.com');
    } else {
      console.log('✅ Response test user already exists');
    }

    console.log('\n🎉 Test users ready for intuition API!');
    console.log('\nYou can now:');
    console.log('1. Create intuitions without authentication');
    console.log('2. Test all intuition endpoints');
    console.log('3. Add responses to intuitions');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

createTestUser(); 