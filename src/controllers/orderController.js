const { validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { sendOrderConfirmation } = require('../utils/email');

exports.createOrder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { items } = req.body; // [{ product, quantity }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items required' });
    }
    const productIds = items.map(i => i.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map(p => [String(p._id), p]));
    let totalPrice = 0;
    const orderItems = items.map(i => {
      const p = productMap.get(String(i.product));
      if (!p) throw new Error('Product not found');
      if (p.stock < i.quantity) throw new Error('Insufficient stock');
      const price = p.price * i.quantity;
      totalPrice += price;
      return { product: p._id, quantity: i.quantity, price: p.price };
    });
    // Decrement stock
    await Promise.all(
      items.map(i => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.quantity } }))
    );
    const order = await Order.create({ user: req.user.id, items: orderItems, totalPrice });
    // fire-and-forget email if SMTP configured
    if (process.env.SMTP_HOST) {
      const user = await User.findById(req.user.id).select('email');
      if (user && user.email) {
        sendOrderConfirmation(user.email, order).catch(() => {});
      }
    }
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('items.product');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.listOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').populate('items.product');
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // pending | shipped | delivered
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};


