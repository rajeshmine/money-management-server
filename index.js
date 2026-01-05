require('dotenv').config();
const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
const mongoose = require('mongoose');
const morgan = require('morgan');


// Import your routes
const authRoutes = require('./routes/auth');
const superAdminRoutes = require('./routes/superAdmin');
const chitGroupRoutes = require('./routes/groups');
const adminRoutes = require('./routes/admin');
const Auction = require('./models/Auction');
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

// -----------------------------
// Test function executed on cold start
const tst = async () => {
  try {
    await connectDB();
    console.log("TST function executed on cold start!");
  } catch (err) {
    console.error("TST function failed:", err);
  }
};

// Call test function immediately on cold start
tst();

// -----------------------------
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.options("*", cors()); // allow preflight for all routes


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/super', superAdminRoutes);
app.use('/api/groups', chitGroupRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auctions', require('./routes/auctions'));

// -----------------------------
// Lambda handler


module.exports.handler = serverless(app);
// -----------------------------
// Local testing (optional)
// Uncomment for local testing:
const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server running on port ${port}`));
