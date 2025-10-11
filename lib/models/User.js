const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address'],
  },
  phone: {
    type: String,
    trim: true,
    default: '',
    match: [/^(\+\d{1,3}[- ]?)?\d{10}$|^$/, 'Please enter a valid phone number'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
  },
  verificationCode: {
    type: String,
    default: null,
  },
  codeExpires: {
    type: Date,
    default: null,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended', 'Banned'],
    default: 'Inactive'
  },
  failedLoginAttempts: {
    type: Number,
    default: 0,
  },
  resetPasswordToken: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  }
  },
  bannedAt: {
    type: Date,
    default: null
  },
  banReason: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update updatedAt on save
userSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to find user by email
userSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

// Static method to increment failed login attempts
userSchema.statics.incrementFailedLogin = async function (email) {
  return await this.findOneAndUpdate(
    { email },
    { $inc: { failedLoginAttempts: 1 } },
    { new: true }
  );
};

// Static method to reset failed login attempts
userSchema.statics.resetFailedLogin = async function (email) {
  return await this.findOneAndUpdate(
    { email },
    { $set: { failedLoginAttempts: 0 } },
    { new: true }
  );
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);