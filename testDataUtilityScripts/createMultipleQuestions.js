require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../server/config/db');
const Question = require('../server/models/Question');
const adminUser = require('../server/models/adminUser');
const standardUser = require('../server/models/standardUser');

const questionTitles = [
  'How do you structure a large Express.js application?',
  'What is the difference between Promises and async/await in Node.js?',
  'How do you handle authentication with JWT cookies safely?',
  'When should you use MongoDB aggregation instead of multiple queries?',
  'What are the best practices for error handling middleware in Express?',
  'How do you prevent NoSQL injection attacks in Mongoose?',
  'What is the difference between process.nextTick and setImmediate?',
  'How can you implement pagination efficiently in MongoDB?',
  'Why is method-override used in server-rendered Express forms?',
  'How do you manage environment variables across dev and production?',
  'What is the difference between unit tests and Cypress E2E tests?',
  'How do you avoid flaky tests in Cypress web automation?',
  'What are Mongoose schema indexes and when should you add them?',
  'How do you share user state across EJS layouts and partials?',
  'When should you use bcrypt salt rounds higher than 10?'
];

const seedQuestions = async () => {
  try {
    await connectDB();

    const [admins, users] = await Promise.all([
      adminUser.find({}, { _id: 1, username: 1 }),
      standardUser.find({}, { _id: 1, username: 1 })
    ]);

    const availableAuthors = [
      ...users.map(u => ({ userId: u._id, userRole: 'standardUser', username: u.username })),
      ...admins.map(a => ({ userId: a._id, userRole: 'adminUser', username: a.username }))
    ];

    if (availableAuthors.length === 0) {
      availableAuthors.push({
        userId: new mongoose.Types.ObjectId(),
        userRole: 'standardUser',
        username: 'sample_user'
      });
    }

    const now = Date.now();
    const questions = questionTitles.map((title, index) => {
      const author = availableAuthors[Math.floor(Math.random() * availableAuthors.length)];
      return {
        title,
        userId: author.userId,
        userRole: author.userRole,
        username: author.username,
        createdAt: new Date(now - index * 60 * 60 * 1000)
      };
    });

    const result = await Question.insertMany(questions);
    console.log(`Inserted ${result.length} questions`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding questions:', error);
    process.exit(1);
  }
};

seedQuestions();

// command to execute this script:
// node ".\testDataUtilityScripts\createMultipleQuestions.js"
