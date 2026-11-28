const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');

async function rollbackStock(deductedItems) {
  while (deductedItems.length) {
    const item = deductedItems[deductedItems.length - 1];
    const result = await Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: item.quantity } }
    );
    if (result.matchedCount !== 1) {
      throw new Error(`Could not restore stock for product ${item.productId}`);
    }
    deductedItems.pop();
  }
}

function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay is not configured');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

async function createOrder(req, res, next) {
  const deductedItems = [];
  try {
    const { items, address, paymentMethod } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !address || !['Razorpay', 'COD'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Items, delivery address, and a valid payment method are required' });
    }

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({ message: 'Each item must have a valid productId and positive integer quantity' });
      }
    }

    const orderItems = [];
    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!product) {
        await rollbackStock(deductedItems);
        return res.status(400).json({ message: `Out of stock: product ${item.productId} is unavailable in the requested quantity` });
      }
      deductedItems.push({ productId: product._id, quantity: item.quantity });
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    let razorpayOrderId = null;
    if (paymentMethod === 'Razorpay') {
      const razorpayOrder = await getRazorpayClient().orders.create({
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        receipt: `order_${Date.now()}`,
      });
      razorpayOrderId = razorpayOrder.id;
    }

    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      address,
      paymentMethod,
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      razorpayOrderId,
    });
    return res.status(201).json(order);
  } catch (error) {
    if (deductedItems.length) {
      try {
        await rollbackStock(deductedItems);
      } catch (rollbackError) {
        console.error('Failed to restore stock after order creation error:', rollbackError);
      }
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    if (error.message === 'Razorpay is not configured') {
      return res.status(503).json({ message: error.message });
    }
    return next(error);
  }
}

async function getMyOrders(req, res, next) {
  try {
    return res.json(await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }));
  } catch (error) {
    return next(error);
  }
}

async function getAllOrders(req, res, next) {
  try {
    return res.json(await Order.find().populate('userId', 'name email').sort({ createdAt: -1 }));
  } catch (error) {
    return next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid order status' });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Order not found' });

    let order;
    if (status === 'Cancelled') {
      order = await Order.findOneAndUpdate(
        { _id: req.params.id, orderStatus: { $ne: 'Cancelled' } },
        { $set: { orderStatus: 'Cancelled' } },
        { new: true, runValidators: true }
      );
      if (order) {
        await Promise.all(
          order.items.map((item) =>
            Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })
          )
        );
      } else {
        order = await Order.findById(req.params.id);
      }
    } else {
      order = await Order.findByIdAndUpdate(
        req.params.id,
        { $set: { orderStatus: status } },
        { new: true, runValidators: true }
      );
    }
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json(order);
  } catch (error) {
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return next(error);
  }
}

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
