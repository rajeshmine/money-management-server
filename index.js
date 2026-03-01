require('dotenv').config();
const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const mongoose = require('mongoose');
const morgan = require('morgan');

const authMiddleware = require('./middleware/auth');
const adminMiddleware = require('./middleware/admin');
const superAdminMiddleware = require('./middleware/superAdmin');
const memberMiddleware = require('./middleware/member');

// Import your routes
const authRoutes = require('./routes/auth');
const superAdminRoutes = require('./routes/superAdmin');
const chitGroupRoutes = require('./routes/groups');
const adminRoutes = require('./routes/admin');
// -----------------------------
// MongoDB Connection (reuse for Lambda)
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return; // reuse connection
  try {
    await mongoose.connect(process.env.DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    isConnected = true;
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err; // Important: propagate error to Lambda
  }
};

// Connect to DB on cold start (skip in test - tests connect via jest.setup)
if (process.env.NODE_ENV !== 'test') {
  connectDB().catch(err => console.error("DB connect failed:", err));
}

// -----------------------------
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.options("*", cors()); // allow preflight for all routes


// Routes (auth is public, all others require authentication)
app.use('/api/auth', authRoutes);
app.use('/api/super', authMiddleware, superAdminMiddleware, superAdminRoutes);
app.use('/api/groups', authMiddleware, adminMiddleware, chitGroupRoutes);
app.use('/api/admin', authMiddleware, adminMiddleware, adminRoutes);
app.use('/api/auctions', authMiddleware, adminMiddleware, require('./routes/auctions'));
app.use('/api/members', authMiddleware, memberMiddleware, require('./routes/members'));

// -----------------------------
// Lambda handler


module.exports.handler = serverless(app);
module.exports.app = app;

// Local server (skip when running tests)
const port = process.env.PORT || 3001;
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => console.log(`Server running on port ${port}`));
}
