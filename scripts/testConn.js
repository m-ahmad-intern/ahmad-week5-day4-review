// scripts/testConn.js
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => { console.log('Connected OK'); process.exit(0); })
  .catch(err => { console.error('Connection ERROR:', err.message); process.exit(1); });