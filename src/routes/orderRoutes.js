const express = require('express');
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize('Customer'),
  [
    body('items').isArray({ min: 1 }),
    body('items.*.product').isMongoId(),
    body('items.*.quantity').isInt({ min: 1 }),
  ],
  orderController.createOrder
);

router.get('/me', authenticate, authorize('Customer'), orderController.getMyOrders);

router.get('/', authenticate, authorize('Admin'), orderController.listOrders);

router.patch(
  '/:id/status',
  authenticate,
  authorize('Admin'),
  [param('id').isMongoId(), body('status').isIn(['pending', 'shipped', 'delivered'])],
  orderController.updateOrderStatus
);

module.exports = router;


