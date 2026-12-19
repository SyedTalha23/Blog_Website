const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const VoteSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  userRole: {
    type: String,
    enum: ['adminUser', 'standardUser'],
    required: true
  }
}, { _id: false });

const PostSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  body: {
    type: String,
    required: true
  },
  authorUsername: {
    type: String,
    default: null
  },
  authorId: {
    type: Schema.Types.ObjectId,
    default: null
  },
  authorRole: {
    type: String,
    enum: ['adminUser', 'standardUser'],
    default: null
  },
  upvotes: {
    type: [VoteSchema],
    default: []
  },
  downvotes: {
    type: [VoteSchema],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Post', PostSchema);