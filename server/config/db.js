const mongoose = require('mongoose');
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    // Already connected
    return mongoose.connection;
  }
  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Database Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(error);
  }

}

module.exports = connectDB;
