const mongoose = require('mongoose');

let isConnected = false;
let connectionAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000; // 3 seconds
const EXPONENTIAL_BACKOFF_MULTIPLIER = 2;

const connectDB = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    
    // Disable buffering globally to prevent stalling on connection errors
    mongoose.set('bufferCommands', false);
    
    // Add event listeners before connecting
    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error: ${err}`);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected.');
      isConnected = false;
      attemptReconnect();
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
      isConnected = true;
    });

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      retryWrites: true,
      w: 'majority',
      maxPoolSize: 10,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    connectionAttempts = 0; 
  } catch (error) {
    console.error(`❌ MongoDB Connection Error Detail: ${error.message}`);
    isConnected = false;
    connectionAttempts++;
    
    if (connectionAttempts <= MAX_RECONNECT_ATTEMPTS) {
      const delay = RECONNECT_DELAY * Math.pow(EXPONENTIAL_BACKOFF_MULTIPLIER, connectionAttempts - 1);
      console.log(`🔄 Reconnection required. Scheduling attempt ${connectionAttempts}/${MAX_RECONNECT_ATTEMPTS} in ${delay/1000}s...`);
      setTimeout(connectDB, delay);
    } else {
      console.error('CRITICAL: MongoDB connection failed after maximum attempts.');
      console.warn('Running in RESILIENT MODE - Database services will be mock-only.');
    }
  }
};

const attemptReconnect = () => {
  if (connectionAttempts < MAX_RECONNECT_ATTEMPTS && !isConnected) {
    connectionAttempts++;
    const delay = RECONNECT_DELAY * Math.pow(EXPONENTIAL_BACKOFF_MULTIPLIER, connectionAttempts - 1);
    console.log(`🔄 Auto-reconnecting in ${delay/1000}s...`);
    setTimeout(connectDB, delay);
  }
};

// Helper function to check connection status
const isDatabaseConnected = () => isConnected;

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
    process.exit(1);
  }
});

module.exports = connectDB;
module.exports.isDatabaseConnected = isDatabaseConnected;
