const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'vendor', 'admin'], required: true },
  // Student specific
  mobileNumber: { type: String },
  branch: { type: String },
  rollNumber: { type: String },
  walletBalance: { type: Number, default: 0 },
  cardId: { type: String }, // Smart ID card
  // Vendor specific
  shopName: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
