const mongoose = require('mongoose');

async function connectMongo() {
  await mongoose.connect(process.env.MONGODB_URL);
  console.log('MongoDB connected');
}

module.exports = { connectMongo };
