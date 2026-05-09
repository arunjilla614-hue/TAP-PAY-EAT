const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const router = express.Router();

// Recharge Wallet
router.post('/recharge', protect, authorize('student'), async (req, res) => {
  try {
    const { amount } = req.body;
    
    if (amount < 50) {
      return res.status(400).json({ message: 'Minimum recharge amount is ₹50' });
    }

    const user = await User.findById(req.user._id);
    user.walletBalance += amount;
    await user.save();

    await Transaction.create({
      userId: user._id,
      amount,
      type: 'recharge',
      status: 'success',
      reference: 'Self Recharge'
    });

    res.json({ balance: user.walletBalance, message: 'Recharge successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Transactions
router.get('/transactions', protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
