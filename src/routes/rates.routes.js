const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');

const {
  getCurrentRate,
  updateManualRate,
  syncBcvRate,
  getRatesHistory
} = require('../controllers/rates.controller');

router.get('/current', authMiddleware, getCurrentRate);
router.get('/history', authMiddleware, getRatesHistory);
router.post('/manual', authMiddleware, updateManualRate);
router.post('/sync-bcv', authMiddleware, syncBcvRate);

module.exports = router;