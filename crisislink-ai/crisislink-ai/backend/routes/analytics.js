const express = require('express');
const router = express.Router();
const { getAnalytics, getResponders, updateResponderLocation } = require('../controllers/analyticsController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.get('/', verifyToken, requireAdmin, getAnalytics);
router.get('/responders', verifyToken, getResponders);
router.post('/responder/location', verifyToken, updateResponderLocation);

module.exports = router;
