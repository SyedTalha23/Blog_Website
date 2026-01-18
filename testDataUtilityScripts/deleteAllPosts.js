require('dotenv').config();
const connectDB = require('../server/config/db'); 
const Post = require('../server/models/Post');   

const resetPosts = async () => {
  try {

    await connectDB();

    const result = await Post.deleteMany({});
    console.log(`Deleted ${result.deletedCount} posts`);
    process.exit(0);

  } catch (error) {
    console.error('Error resetting posts:', error);
    process.exit(1);
  }
};

resetPosts();


// command to execute this script:
// node "C:\SDET Personal Project\Blog Website Project\testDataUtilityScripts\deleteAllPosts.js"

