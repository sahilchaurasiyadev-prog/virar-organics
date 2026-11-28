const express = require('express');
const { createLead, listLeads, updateLead } = require('../controllers/leadController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', createLead);
router.get('/', protect, authorizeRoles('admin', 'sales_executive'), listLeads);
router.patch('/:id', protect, authorizeRoles('admin', 'sales_executive'), updateLead);

module.exports = router;
