const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  balance: {
    type: Number,
    required: [true, 'Balance is required'],
    default: 0,
    min: [0, 'Balance cannot be negative']
  },
  email: {
    type: String,
    unique: true,
    sparse: true, // Allow multiple null values
    trim: true,
    lowercase: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Automatically manage createdAt and updatedAt
});

// Index for faster queries
userSchema.index({ name: 1 });
userSchema.index({ balance: 1 });

// Instance method to update balance
userSchema.methods.updateBalance = async function(amount) {
  this.balance += amount;
  return await this.save();
};

// Static method to check if user has sufficient balance
userSchema.statics.hasSufficientBalance = async function(userId, amount) {
  const user = await this.findById(userId);
  return user && user.balance >= amount;
};

const User = mongoose.model('User', userSchema);

module.exports = User;