const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProduct,
  getCategories
} = require('../controllers/products.controller');

router.get('/categories', authMiddleware, getCategories);

router.get('/', authMiddleware, getProducts);
router.post('/', authMiddleware, createProduct);
router.get('/:id', authMiddleware, getProductById);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);
router.patch('/:id/toggle', authMiddleware, toggleProduct);

module.exports = router;