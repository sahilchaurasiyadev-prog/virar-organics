require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Lead = require('./models/Lead');
const Order = require('./models/Order');

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Lead.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const [admin, sales, customer] = await User.create([
    { name: 'Virar Organics Admin', email: 'admin@virarorganics.com', password: 'Admin@123', role: 'admin' },
    { name: 'Priya Sales', email: 'sales@virarorganics.com', password: 'Sales@123', role: 'sales_executive' },
    { name: 'Aarav Customer', email: 'customer@virarorganics.com', password: 'Customer@123', role: 'customer' },
  ]);

  const products = await Product.create([
    { name: 'Cold-Pressed Coconut Oil', category: 'Oils', price: 420, stock: 24, description: 'Wood-pressed coconut oil made from carefully selected coconuts.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Coconut_oil_2.jpg/960px-Coconut_oil_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Alphonso Mango Pulp', category: 'Fruit Products', price: 280, stock: 18, description: 'Naturally sweet Alphonso mango pulp with no added preservatives.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Alphonso_mango_pulp_%282026%29.jpg/960px-Alphonso_mango_pulp_%282026%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Organic Jaggery Powder', category: 'Sweeteners', price: 160, stock: 35, description: 'Unrefined jaggery powder made from organically grown sugarcane.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Jaggery_cubes.jpg/960px-Jaggery_cubes.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'A2 Gir Cow Ghee', category: 'Dairy', price: 850, stock: 12, description: 'Traditional bilona ghee prepared from A2 Gir cow milk.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Pure_Ghee-Homemade-Maharashtra.jpg/960px-Pure_Ghee-Homemade-Maharashtra.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Raw Forest Honey', category: 'Sweeteners', price: 390, stock: 20, description: 'Unprocessed wild forest honey with its natural aroma.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Dipper_stick_and_honey_in_a_jar.jpg/960px-Dipper_stick_and_honey_in_a_jar.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Organic Turmeric Powder', category: 'Spices', price: 145, stock: 40, description: 'Sun-dried turmeric roots ground in small batches.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Turmeric_Powder_Spelled_Out.jpg/960px-Turmeric_Powder_Spelled_Out.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Red Rice', category: 'Grains', price: 190, stock: 28, description: 'Wholesome, unpolished red rice sourced from local farms.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Red_rice.jpg/960px-Red_rice.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Moringa Leaf Powder', category: 'Superfoods', price: 220, stock: 16, description: 'Finely milled moringa leaves, gently dried to retain nutrients.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Moringa_leaves_powder.jpg/960px-Moringa_leaves_powder.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Organic Peanut Butter', category: 'Spreads', price: 310, stock: 1, description: 'Stone-ground roasted peanuts with no refined sugar or additives.', imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Peanut_butter_glass.jpg/960px-Peanut_butter_glass.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
    { name: 'Cold-Pressed Sesame Oil', category: 'Oils', price: 460, stock: 14, description: 'Aromatic sesame oil extracted using a traditional wooden press.', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Sesame_oil.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled' },
  ]);

  const today = new Date();
  const todayFollowUp = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));
  const tomorrowFollowUp = new Date(todayFollowUp);
  tomorrowFollowUp.setUTCDate(tomorrowFollowUp.getUTCDate() + 1);
  const leads = await Lead.create([
    { name: 'Meera Shah', phone: '+91 98765 43210', email: 'meera@example.com', product: 'Cold-Pressed Coconut Oil', quantity: 50, message: 'Interested in a wholesale rate.', followUpDate: todayFollowUp },
    { name: 'Rohan Patil', phone: '+91 98765 43211', email: 'rohan@example.com', product: 'Organic Jaggery Powder', quantity: 30, message: 'Please share bulk packaging options.', followUpDate: todayFollowUp },
    { name: 'Ananya Desai', phone: '+91 98765 43212', email: 'ananya@example.com', product: 'A2 Gir Cow Ghee', quantity: 12, status: 'Contacted', followUpDate: tomorrowFollowUp, notes: [{ text: 'Sent catalogue and pricing.', addedAt: new Date() }] },
    { name: 'Kunal More', phone: '+91 98765 43213', email: 'kunal@example.com', product: 'Alphonso Mango Pulp', quantity: 80, status: 'Converted', message: 'Seasonal restaurant supply.' },
    { name: 'Fatima Khan', phone: '+91 98765 43214', email: 'fatima@example.com', product: 'Organic Turmeric Powder', quantity: 25, status: 'New', message: 'Enquiry for retail store.' },
  ]);

  await Order.create([
    {
      userId: customer._id,
      items: [{ productId: products[0]._id, name: products[0].name, price: products[0].price, quantity: 2 }],
      totalAmount: products[0].price * 2,
      address: { fullName: customer.name, phone: '+91 90000 11111', street: 'Station Road', city: 'Virar', pincode: '401303' },
      paymentMethod: 'COD',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      userId: customer._id,
      items: [{ productId: products[2]._id, name: products[2].name, price: products[2].price, quantity: 3 }],
      totalAmount: products[2].price * 3,
      address: { fullName: customer.name, phone: '+91 90000 11111', street: 'Station Road', city: 'Virar', pincode: '401303' },
      paymentMethod: 'Razorpay',
      paymentStatus: 'Paid',
      orderStatus: 'Paid',
      razorpayOrderId: 'seed_razorpay_order_paid',
      razorpayPaymentId: 'seed_razorpay_payment_paid',
    },
    {
      userId: customer._id,
      items: [{ productId: products[4]._id, name: products[4].name, price: products[4].price, quantity: 1 }],
      totalAmount: products[4].price,
      address: { fullName: customer.name, phone: '+91 90000 11111', street: 'Station Road', city: 'Virar', pincode: '401303' },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
    },
  ]);

  console.log(`Seeded ${await User.countDocuments()} users, ${products.length} products, ${leads.length} leads, and 3 orders.`);
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
