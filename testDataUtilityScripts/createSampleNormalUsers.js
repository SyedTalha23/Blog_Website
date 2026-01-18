require('dotenv').config();
const connectDB = require('../server/config/db');
const NormalUser = require('../server/models/normalUser');
const bcrypt = require('bcrypt');

const createNormalUsers = async () => {
  try {
    await connectDB();

    const users = [
      { username: 'user1', password: await bcrypt.hash('user123', 10) },
      { username: 'user2', password: await bcrypt.hash('user123', 10) },
      { username: 'user3', password: await bcrypt.hash('user123', 10) }
    ];

    const inserted = await NormalUser.insertMany(users);
    console.log(`Inserted ${inserted.length} normal users`);
    process.exit(0);

  } catch (error) {
    console.error('Error creating normal users:', error);
    process.exit(1);
  }
};

createNormalUsers();

// Command to run:
// node "C:\SDET Personal Project\Blog Website Project\testDataUtilityScripts\createSampleNormalUsers.js"
