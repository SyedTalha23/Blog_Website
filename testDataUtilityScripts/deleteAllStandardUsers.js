require('dotenv').config();
const connectDB = require('../server/config/db');
const standardUser = require('../server/models/standardUser');

const deleteStandardUsers = async () => {
  try {
    await connectDB();

    const result = await standardUser.deleteMany({});
    console.log(`Deleted ${result.deletedCount} standard users`);
    process.exit(0);

  } catch (error) {
    console.error('Error deleting standard users:', error);
    process.exit(1);
  }
};

deleteStandardUsers();

// Command to run:
// node ".\testDataUtilityScripts\deleteAllStandardUsers.js"
