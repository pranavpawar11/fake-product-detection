/**
 * Script to create an admin user
 * Run: node utils/createAdmin.js
 */
const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../../.env')
});

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// User Schema (simplified)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isApproved: Boolean,
  isBlocked: Boolean
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Create Admin User
const createAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@system.com' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email: admin@system.com');
      console.log('Role:', existingAdmin.role);
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Create admin user
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@system.com',
      password: hashedPassword,
      role: 'admin',
      isApproved: true,
      isBlocked: false
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('================================');
    console.log('Email: admin@system.com');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('================================');
    console.log('\n⚠️  IMPORTANT: Change the password after first login!');
    
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  }
};

// Run the script
(async () => {
  await connectDB();
  await createAdmin();
})();