require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const leadRoutes = require('./routes/leadRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const configuredFrontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, '');

app.use(cors({
  origin(origin, callback) {
    if (!configuredFrontendUrl) return callback(null, '*');
    if (!origin || origin === configuredFrontendUrl || origin === 'http://localhost:5173') {
      return callback(null, origin || configuredFrontendUrl);
    }
    return callback(null, false);
  },
}));
app.use('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), webhookRoutes);
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  return res.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  await mongoose.connect(process.env.MONGO_URI);
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => console.log(`Virar Organics API listening on port ${port}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start API:', error);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
