const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');

const {
  getCurrentWeeklyPurchase,
  saveWeeklyPurchase,
  getPurchasesHistory,
  getPurchaseDetail
} = require('../controllers/purchases.controller');

router.get('/week/current', authMiddleware, getCurrentWeeklyPurchase);
router.post('/', authMiddleware, saveWeeklyPurchase);
router.get('/', authMiddleware, getPurchasesHistory);
router.get('/:id', authMiddleware, getPurchaseDetail);

module.exports = router;