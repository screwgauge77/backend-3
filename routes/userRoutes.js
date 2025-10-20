const express = require('express');
const router = express.Router();
const {
  createUsers,
  getAllUsers,
  getUserById,
  transferMoney,
  createUser,
  updateBalance
} = require('../controllers/userController');

// User management routes
router.post('/create-users', createUsers);        // Create sample users (testing)
router.post('/users', createUser);                // Create single user
router.get('/users', getAllUsers);                // Get all users
router.get('/users/:id', getUserById);            // Get user by ID
router.patch('/users/:id/balance', updateBalance); // Update user balance (testing)

// Transfer route
router.post('/transfer', transferMoney);          // Transfer money between users

module.exports = router;