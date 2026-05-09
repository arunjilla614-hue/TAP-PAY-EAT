const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Item = require('../models/Item');
const Order = require('../models/Order');

const router = express.Router();

// Get all items for a specific vendor (public or student)
router.get('/items/:vendorId', async (req, res) => {
  try {
    const items = await Item.find({ vendorId: req.params.vendorId });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get my items (vendor only)
router.get('/items', protect, authorize('vendor'), async (req, res) => {
  try {
    const items = await Item.find({ vendorId: req.user._id });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add Item
router.post('/items', protect, authorize('vendor'), async (req, res) => {
  try {
    const item = await Item.create({ ...req.body, vendorId: req.user._id });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Item
router.put('/items/:id', protect, authorize('vendor'), async (req, res) => {
  try {
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, vendorId: req.user._id },
      req.body,
      { new: true }
    );
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Item
router.delete('/items/:id', protect, authorize('vendor'), async (req, res) => {
  try {
    await Item.findOneAndDelete({ _id: req.params.id, vendorId: req.user._id });
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Incoming Orders
router.get('/orders', protect, authorize('vendor'), async (req, res) => {
  try {
    const orders = await Order.find({ vendorId: req.user._id }).populate('studentId', 'name rollNumber').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Order Status
router.put('/orders/:id/status', protect, authorize('vendor'), async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, vendorId: req.user._id },
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
