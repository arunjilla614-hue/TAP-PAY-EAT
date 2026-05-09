const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Item = require('../models/Item');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');

const router = express.Router();

// Get available vendors
router.get('/vendors', async (req, res) => {
  try {
    const vendors = await User.find({ role: 'vendor' }).select('name shopName email');
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Place Order
router.post('/orders', protect, authorize('student'), async (req, res) => {
  try {
    const { vendorId, items } = req.body; // items: [{ itemId, quantity }]

    let totalAmount = 0;
    const orderItems = [];

    for (let i of items) {
      const item = await Item.findById(i.itemId);
      if (!item || !item.isAvailable) {
        return res.status(400).json({ message: `Item not available` });
      }
      totalAmount += item.price * i.quantity;
      orderItems.push({
        itemId: item._id,
        name: item.name,
        price: item.price,
        quantity: i.quantity
      });
    }

    const student = await User.findById(req.user._id);

    if (student.walletBalance < totalAmount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Deduct balance
    student.walletBalance -= totalAmount;
    await student.save();

    // Create Order
    const order = await Order.create({
      studentId: student._id,
      vendorId,
      items: orderItems,
      totalAmount,
      status: 'pending'
    });

    // Create Transaction
    await Transaction.create({
      userId: student._id,
      amount: totalAmount,
      type: 'payment',
      status: 'success',
      reference: `Order ${order._id}`
    });

    res.status(201).json({ message: 'Order placed successfully', order, balance: student.walletBalance });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get My Orders
router.get('/orders', protect, authorize('student'), async (req, res) => {
  try {
    const orders = await Order.find({ studentId: req.user._id }).populate('vendorId', 'shopName name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
