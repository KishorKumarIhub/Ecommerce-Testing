const express = require('express');
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const authController = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').isString().isLength({ min: 2 }),
    body('email').isEmail(),
    body('password').isString().isLength({ min: 6 }),
    body('role').optional().isIn(['Customer', 'Admin']),
  ],
  authController.register
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().isLength({ min: 6 })],
  authController.login
);

router.post('/refresh', [body('refreshToken').isString()], authController.refresh);

router.get('/me', authenticate, authController.me);

module.exports = router;


