require('dotenv').config();
const connectDB = require('../server/config/db');
const Question = require('../server/models/Question');
const Answer = require('../server/models/Answer');

const resetQuestions = async () => {
  try {
    await connectDB();

    const questionResult = await Question.deleteMany({});
    const answerResult = await Answer.deleteMany({});
    console.log(`Deleted ${questionResult.deletedCount} questions and ${answerResult.deletedCount} answers`);
    process.exit(0);
  } catch (error) {
    console.error('Error resetting questions:', error);
    process.exit(1);
  }
};

resetQuestions();

// command to execute this script:
// node ".\testDataUtilityScripts\deleteAllQuestions.js"
