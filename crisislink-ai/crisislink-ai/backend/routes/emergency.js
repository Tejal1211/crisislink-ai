const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  createEmergency,
  getAllEmergencies,
  getMyEmergencies,
  assignResponder,
  resolveEmergency,
  getEmergencyById,
} = require('../controllers/emergencyController');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/create', verifyToken, upload.single('photo'), createEmergency);
router.get('/all', verifyToken, requireAdmin, getAllEmergencies);
router.get('/my', verifyToken, getMyEmergencies);
router.get('/:id', verifyToken, getEmergencyById);
router.patch('/assign/:id', verifyToken, requireAdmin, assignResponder);
router.patch('/resolve/:id', verifyToken, requireAdmin, resolveEmergency);

module.exports = router;
