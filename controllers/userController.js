const User = require('../models/User');

// @desc    Create new users (for testing)
// @route   POST /api/create-users
// @access  Public
exports.createUsers = async (req, res) => {
  try {
    // Clear existing users (only for development/testing)
    await User.deleteMany({});

    // Create sample users
    const users = await User.insertMany([
      { name: 'Alice', balance: 1000 },
      { name: 'Bob', balance: 500 }
    ]);

    res.status(201).json({
      message: 'Users created',
      users: users.map(user => ({
        name: user.name,
        balance: user.balance,
        _id: user._id
      }))
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating users',
      error: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Public
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('name balance _id');
    
    res.status(200).json({
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Public
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name balance _id');
    
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.status(200).json({
      user
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        message: 'Invalid user ID format'
      });
    }
    res.status(500).json({
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// @desc    Transfer money between users
// @route   POST /api/transfer
// @access  Public
exports.transferMoney = async (req, res) => {
  try {
    const { fromUserId, toUserId, amount } = req.body;

    // ========== VALIDATION ==========
    
    // 1. Validate required fields
    if (!fromUserId || !toUserId || !amount) {
      return res.status(400).json({
        message: 'fromUserId, toUserId, and amount are required'
      });
    }

    // 2. Validate amount
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        message: 'Amount must be a positive number'
      });
    }

    // 3. Check if transferring to same account
    if (fromUserId === toUserId) {
      return res.status(400).json({
        message: 'Cannot transfer to the same account'
      });
    }

    // ========== FETCH USERS ==========

    // Fetch both users
    const sender = await User.findById(fromUserId);
    const receiver = await User.findById(toUserId);

    // 4. Check if sender exists
    if (!sender) {
      return res.status(404).json({
        message: 'Sender account not found'
      });
    }

    // 5. Check if receiver exists
    if (!receiver) {
      return res.status(404).json({
        message: 'Receiver account not found'
      });
    }

    // ========== BALANCE VALIDATION ==========

    // 6. Check if sender has sufficient balance
    if (sender.balance < amount) {
      return res.status(400).json({
        message: 'Insufficient balance',
        senderBalance: sender.balance,
        requestedAmount: amount,
        shortfall: amount - sender.balance
      });
    }

    // ========== PERFORM TRANSFER ==========

    // Store original balances for logging
    const originalSenderBalance = sender.balance;
    const originalReceiverBalance = receiver.balance;

    // Deduct from sender
    sender.balance -= amount;
    await sender.save();

    // Add to receiver
    receiver.balance += amount;
    await receiver.save();

    // Calculate new balances
    const newSenderBalance = sender.balance;
    const newReceiverBalance = receiver.balance;

    // ========== RETURN SUCCESS RESPONSE ==========

    res.status(200).json({
      message: `Transferred $${amount} from ${sender.name} to ${receiver.name}`,
      transfer: {
        amount,
        from: {
          userId: sender._id,
          name: sender.name,
          previousBalance: originalSenderBalance,
          newBalance: newSenderBalance
        },
        to: {
          userId: receiver._id,
          name: receiver.name,
          previousBalance: originalReceiverBalance,
          newBalance: newReceiverBalance
        }
      },
      senderBalance: newSenderBalance,
      receiverBalance: newReceiverBalance
    });

  } catch (error) {
    console.error('Transfer error:', error);
    
    // Handle invalid ObjectId format
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        message: 'Invalid user ID format'
      });
    }

    res.status(500).json({
      message: 'Error processing transfer',
      error: error.message
    });
  }
};

// @desc    Create a new user
// @route   POST /api/users
// @access  Public
exports.createUser = async (req, res) => {
  try {
    const { name, balance } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        message: 'Name is required'
      });
    }

    const userData = { name };
    if (balance !== undefined) {
      userData.balance = balance;
    }

    const user = await User.create(userData);

    res.status(201).json({
      message: 'User created successfully',
      user: {
        _id: user._id,
        name: user.name,
        balance: user.balance
      }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating user',
      error: error.message
    });
  }
};

// @desc    Update user balance (for testing)
// @route   PATCH /api/users/:id/balance
// @access  Public
exports.updateBalance = async (req, res) => {
  try {
    const { balance } = req.body;

    if (balance === undefined || typeof balance !== 'number') {
      return res.status(400).json({
        message: 'Valid balance is required'
      });
    }

    if (balance < 0) {
      return res.status(400).json({
        message: 'Balance cannot be negative'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const oldBalance = user.balance;
    user.balance = balance;
    await user.save();

    res.status(200).json({
      message: 'Balance updated',
      user: {
        _id: user._id,
        name: user.name,
        oldBalance,
        newBalance: user.balance
      }
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        message: 'Invalid user ID format'
      });
    }
    res.status(500).json({
      message: 'Error updating balance',
      error: error.message
    });
  }
};