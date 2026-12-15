const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is missing. Create server/.env using .env.example.');
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 7000 });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
module.exports = connectDB;
