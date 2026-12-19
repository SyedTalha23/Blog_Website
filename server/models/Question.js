const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const QuestionSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  userRole: {
    type: String,
    enum: ['adminUser', 'standardUser'],
    required: true
  },
  username: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('Question', QuestionSchema);
