const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');

const {
  getDashboardStats
} = require('../controllers/stats.controller');

router.get('/dashboard', authMiddleware, getDashboardStats);

module.exports = router;