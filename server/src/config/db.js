import mongoose from 'mongoose';
import env from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);

  const isAtlas = env.MONGO_URI.startsWith('mongodb+srv://');

  const options = {
    serverSelectionTimeoutMS: isAtlas ? 10000 : 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: isAtlas ? 20 : 10,
    autoIndex: !env.isProduction,
  };

  try {
    await mongoose.connect(process.env.MONGO_URI, options);
    const dbName = mongoose.connection.name;
    const host = mongoose.connection.host;
    console.log(
      `MongoDB connected (${isAtlas ? 'Atlas' : 'Local'}): ${host}/${dbName}`
    );
  } catch (err) {
    if (isAtlas) {
      console.error(
        'MongoDB Atlas connection failed. Check your username/password, database name, and Atlas Network Access IP allowlist.'
      );
    }
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('MongoDB disconnected cleanly.');
  }
}

mongoose.connection.on('error', (err) => {
  console.error('MongoDB runtime error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  if (!env.isProduction) {
    console.warn('MongoDB connection lost.');
  }
});
