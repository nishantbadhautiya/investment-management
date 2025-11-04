import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Import routes
import dashboardRoutes from './routes/dashboard.js';
import investmentPlanRoutes from './routes/investmentPlans.js';
import investorRoutes from './routes/investors.js';
import investorAuthRoutes from './routes/investorAuth.js';
import depositRoutes from './routes/deposits.js';
import withdrawalRoutes from './routes/withdrawals.js';
import miscellaneousRoutes from './routes/miscellaneous.js';

import authRoutes from './routes/auth.js';

// Import middleware
import { verifyToken } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
const result = dotenv.config({ path: join(__dirname, 'config.env') });
if (result.error) {
  console.error('Error loading .env file:', result.error);
}

const app = express();

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check route (no auth required)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Investment Management System API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);
app.use('/api/investor-auth', investorAuthRoutes);

// Protected routes (authentication required)
app.use('/api/dashboard', verifyToken, dashboardRoutes);
app.use('/api/investment-plans', verifyToken, investmentPlanRoutes);
app.use('/api/investors', verifyToken, investorRoutes);
app.use('/api/deposits', depositRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api', miscellaneousRoutes);


// 404 handler for protected routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }))
    });
  }
  
  if (error.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid ID format'
    });
  }
  
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      status: 'error',
      message: `${field} already exists`
    });
  }
  
  res.status(500).json({
    status: 'error',
    message: 'Internal server error'
  });
});

// Connect to MongoDB
const connectDB = async () => {
  try {
    // Decrypt MongoDB URI if encrypted
    let mongoDBURI = process.env.MONGODB_URI;
    
    if (mongoDBURI) {
      try {
      } catch (decryptError) {
        console.error('Failed to decrypt MongoDB URI:', decryptError);
        process.exit(1);
      }
    }
    
    if (!mongoDBURI) {
      console.error('MongoDB URI not found. Please set MONGODB_URI or MONGODB_URI_ENCRYPTED in config.env');
      process.exit(1);
    }
    
    const conn = await mongoose.connect(mongoDBURI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Start server
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
};

startServer();

export default app; 