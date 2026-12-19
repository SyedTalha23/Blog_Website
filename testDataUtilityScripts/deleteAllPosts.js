require('dotenv').config();
const connectDB = require('../server/config/db'); 
const Post = require('../server/models/Post');
const Comment = require('../server/models/Comment');   

const resetPosts = async () => {
  try {

    await connectDB();

    const result = await Post.deleteMany({});
    const commentResult = await Comment.deleteMany({});
    console.log(`Deleted ${result.deletedCount} posts and ${commentResult.deletedCount} comments`);
    process.exit(0);

  } catch (error) {
    console.error('Error resetting posts:', error);
    process.exit(1);
  }
};

resetPosts();


// command to execute this script:
// node ".\testDataUtilityScripts\deleteAllPosts.js"

