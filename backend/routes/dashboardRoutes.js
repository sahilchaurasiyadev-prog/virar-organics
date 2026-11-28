const express = require('express');
const { getStats } = require('../controllers/dashboardController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, authorizeRoles('admin'), getStats);

module.exports = router;
