require('dotenv').config();
const connectDB = require('../server/config/db');
const AdminUser = require('../server/models/adminUser');

const resetAdminUsers = async () => {
  try {
    await connectDB();

    const result = await AdminUser.deleteMany({});
    console.log(`Deleted ${result.deletedCount} admin users`);
    process.exit(0);

  } catch (error) {
    console.error('Error deleting admin users:', error);
    process.exit(1);
  }
};

resetAdminUsers();

// Command to run:
// node "C:\SDET Personal Project\Blog Website Project\testDataUtilityScripts\deleteAllAdminUsers.js"
