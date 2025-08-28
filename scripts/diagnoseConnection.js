// Enhanced connection test with detailed error reporting
require('dotenv').config();
const mongoose = require('mongoose');

console.log('Starting MongoDB connection test...');
console.log('MONGO_URI is', process.env.MONGO_URI ? 'SET' : 'NOT SET');

if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI environment variable is not set');
  console.log('Please set your MongoDB Atlas connection string in .env file');
  process.exit(1);
}

// Hide sensitive parts of URI for logging
const safeUri = process.env.MONGO_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
console.log('Attempting to connect to:', safeUri);

mongoose.connect(process.env.MONGO_URI, { 
  serverSelectionTimeoutMS: 10000,
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => { 
    console.log('✅ Connected to MongoDB successfully!'); 
    mongoose.disconnect();
    process.exit(0); 
  })
  .catch(err => { 
    console.error('❌ Connection failed:', err.message);
    
    // Provide specific guidance based on error type
    if (err.message.includes('authentication failed')) {
      console.log('\n🔧 Possible solutions:');
      console.log('1. Check your username and password in the connection string');
      console.log('2. Ensure the database user has proper permissions');
      console.log('3. Make sure special characters in password are URL-encoded');
    } else if (err.message.includes('timed out') || err.message.includes('ENOTFOUND')) {
      console.log('\n🔧 Possible solutions:');
      console.log('1. Check your internet connection');
      console.log('2. Verify your IP address is whitelisted in MongoDB Atlas');
      console.log('3. Try adding 0.0.0.0/0 to whitelist temporarily for testing');
    } else if (err.message.includes('bad auth')) {
      console.log('\n🔧 Possible solutions:');
      console.log('1. Verify database name in connection string');
      console.log('2. Check if the database user exists and has correct permissions');
    }
    
    console.log('\nFull error details:', err);
    process.exit(1); 
  });
