const express = require('express');
const router = express.Router();
const { analyzeEmergency, getEmergencyAdvice, translateEmergency, generateAdminSummary } = require('../controllers/aiController');
const { verifyToken } = require('../middleware/auth');

router.post('/analyze', verifyToken, analyzeEmergency);
router.post('/advice', verifyToken, getEmergencyAdvice);
router.post('/translate', verifyToken, translateEmergency);
router.post('/summary', verifyToken, generateAdminSummary);

module.exports = router;
