const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['recharge', 'payment'], required: true },
  status: { type: String, enum: ['success', 'failed'], default: 'success' },
  reference: { type: String } // e.g., Order ID or Recharge ref
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
