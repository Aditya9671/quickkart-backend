import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Stripe from 'stripe';

export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  });
  res.status(201).json(order);
});

export const payOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // If STRIPE is configured, create a PaymentIntent, otherwise mock success
  const secret = process.env.STRIPE_SECRET;
  if (secret) {
    const stripe = new Stripe(secret);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.totalPrice * 100),
      currency: 'usd',
      payment_method_types: ['card']
    });
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = { id: paymentIntent.id, status: paymentIntent.status };
    await order.save();
    res.json({ message: 'Payment successful', order, clientSecret: paymentIntent.client_secret });
  } else {
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = { id: 'mock', status: 'succeeded' };
    await order.save();
    res.json({ message: 'Payment mocked as successful', order });
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const { status, isDelivered } = req.body;
  if (status) order.status = status;
  if (isDelivered !== undefined) {
    order.isDelivered = isDelivered;
    order.deliveredAt = isDelivered ? new Date() : null;
  }
  const updated = await order.save();
  res.json(updated);
});
