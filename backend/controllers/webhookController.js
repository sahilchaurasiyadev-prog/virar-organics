const crypto = require('crypto');
const Order = require('../models/Order');

function verifySignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest();
  let received;
  try {
    received = Buffer.from(signature, 'hex');
  } catch (error) {
    return false;
  }
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

async function handleRazorpayWebhook(req, res, next) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return res.status(503).json({ message: 'Razorpay webhook is not configured' });

    const signature = req.get('x-razorpay-signature');
    if (!verifySignature(req.body, signature, secret)) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    let event;
    try {
      event = JSON.parse(req.body.toString('utf8'));
    } catch (error) {
      return res.status(400).json({ message: 'Invalid webhook payload' });
    }
    if (!['payment.captured', 'order.paid'].includes(event.event)) {
      return res.status(200).json({ status: 'ignored' });
    }

    const payment = event.payload && event.payload.payment && event.payload.payment.entity;
    const razorpayOrder = event.payload && event.payload.order && event.payload.order.entity;
    const razorpayOrderId = (payment && payment.order_id) || (razorpayOrder && razorpayOrder.id);
    const razorpayPaymentId = payment && payment.id;
    if (!razorpayOrderId) return res.status(400).json({ message: 'Webhook is missing the Razorpay order ID' });

    const existingOrder = await Order.findOne({ razorpayOrderId });
    if (!existingOrder) return res.status(200).json({ status: 'order_not_found' });
    if (existingOrder.paymentStatus === 'Paid') {
      return res.status(200).json({ status: 'already_processed' });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: existingOrder._id, paymentStatus: { $ne: 'Paid' } },
      {
        $set: {
          paymentStatus: 'Paid',
          orderStatus: 'Paid',
          ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
        },
      },
      { new: true }
    );
    return res.status(200).json({ status: updatedOrder ? 'processed' : 'already_processed' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { handleRazorpayWebhook };
