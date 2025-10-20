const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const userRoutes = require('./routes/userRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ==================== ROUTES ====================

// Home route
app.get('/', (req, res) => {
  res.json({
    message: '💰 Banking Transfer System API',
    version: '1.0.0',
    endpoints: {
      createSampleUsers: 'POST /api/create-users',
      getAllUsers: 'GET /api/users',
      getUserById: 'GET /api/users/:id',
      createUser: 'POST /api/users',
      updateBalance: 'PATCH /api/users/:id/balance',
      transfer: 'POST /api/transfer'
    },
    documentation: {
      transfer: {
        method: 'POST',
        endpoint: '/api/transfer',
        body: {
          fromUserId: 'string (MongoDB ObjectId)',
          toUserId: 'string (MongoDB ObjectId)',
          amount: 'number (positive)'
        }
      }
    }
  });
});

// API routes
app.use('/api', userRoutes);

// ==================== ERROR HANDLING ====================

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// ==================== START SERVER ====================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\n📌 Quick Start:`);
  console.log(`   1. POST http://localhost:${PORT}/api/create-users - Create sample users`);
  console.log(`   2. GET http://localhost:${PORT}/api/users - View all users`);
  console.log(`   3. POST http://localhost:${PORT}/api/transfer - Transfer money\n`);
});