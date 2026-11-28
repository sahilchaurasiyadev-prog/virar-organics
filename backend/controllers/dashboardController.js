const Order = require('../models/Order');
const Lead = require('../models/Lead');

async function getStats(req, res, next) {
  try {
    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [ordersToday, revenueResult, newLeadsCount] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: todayStart, $lt: tomorrowStart } }),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: monthStart },
            orderStatus: { $ne: 'Cancelled' },
            paymentStatus: 'Paid',
          },
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Lead.countDocuments({ status: 'New' }),
    ]);

    return res.json({
      ordersToday,
      monthlyRevenue: revenueResult.length ? revenueResult[0].total : 0,
      newLeadsCount,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getStats };
