require('dotenv').config();
const connectDB = require('../server/config/db');
const AdminUser = require('../server/models/adminUser');
const bcrypt = require('bcrypt');

const createAdminUsers = async () => {
  try {
    await connectDB();

    const users = [
      { username: 'admin1', password: await bcrypt.hash('admin123', 10) },
      { username: 'admin2', password: await bcrypt.hash('admin123', 10) },
      { username: 'admin3', password: await bcrypt.hash('admin123', 10) }
    ];

    const inserted = await AdminUser.insertMany(users);
    console.log(`Inserted ${inserted.length} admin users`);
    process.exit(0);

  } catch (error) {
    console.error('Error creating admin users:', error);
    process.exit(1);
  }
};

createAdminUsers();

// Command to run:
// node "C:\SDET Personal Project\Blog Website Project\testDataUtilityScripts\createSampleAdminUsers.js"
