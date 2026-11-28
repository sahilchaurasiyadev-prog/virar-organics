const express = require('express');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/', authorizeRoles('customer'), createOrder);
router.get('/my-orders', authorizeRoles('customer'), getMyOrders);
router.get('/', authorizeRoles('admin'), getAllOrders);
router.patch('/:id/status', authorizeRoles('admin'), updateOrderStatus);

module.exports = router;
