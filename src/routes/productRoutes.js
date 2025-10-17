const express = require('express');
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const productController = require('../controllers/productController');

const router = express.Router();

router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);

router.post(
  '/',
  authenticate,
  authorize('Admin'),
  [
    body('title').isString().isLength({ min: 2 }),
    body('price').isFloat({ min: 0 }),
    body('stock').isInt({ min: 0 }),
  ],
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('Admin'),
  [param('id').isMongoId()],
  productController.updateProduct
);

router.delete('/:id', authenticate, authorize('Admin'), [param('id').isMongoId()], productController.deleteProduct);

module.exports = router;


