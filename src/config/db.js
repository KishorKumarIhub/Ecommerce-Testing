const mongoose = require('mongoose');

async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined');
  }
  mongoose.set('strictQuery', false);
  await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
}

module.exports = { connectDatabase };


