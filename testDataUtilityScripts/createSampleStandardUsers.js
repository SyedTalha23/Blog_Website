require('dotenv').config();
const connectDB = require('../server/config/db');
const standardUser = require('../server/models/standardUser');
const bcrypt = require('bcrypt');

const createStandardUsers = async () => {
  try {
    await connectDB();

    const users = [
      { username: 'user1', password: await bcrypt.hash('user123', 10) },
      { username: 'user2', password: await bcrypt.hash('user123', 10) },
      { username: 'user3', password: await bcrypt.hash('user123', 10) }
    ];

    const inserted = await standardUser.insertMany(users);
    console.log(`Inserted ${inserted.length} standard users`);
    process.exit(0);

  } catch (error) {
    console.error('Error creating standard users:', error);
    process.exit(1);
  }
};

createStandardUsers();

// Command to run:
// node ".\testDataUtilityScripts\createSampleStandardUsers.js"
