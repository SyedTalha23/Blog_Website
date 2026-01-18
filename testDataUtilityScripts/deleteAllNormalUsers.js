require('dotenv').config();
const connectDB = require('../server/config/db');
const NormalUser = require('../server/models/normalUser');

const resetNormalUsers = async () => {
  try {
    await connectDB();

    const result = await NormalUser.deleteMany({});
    console.log(`Deleted ${result.deletedCount} normal users`);
    process.exit(0);

  } catch (error) {
    console.error('Error deleting normal users:', error);
    process.exit(1);
  }
};

resetNormalUsers();

// Command to run:
// node "C:\SDET Personal Project\Blog Website Project\testDataUtilityScripts\deleteAllNormalUsers.js"
