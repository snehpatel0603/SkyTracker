const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const authController = require('../controllers/authController');
const User = require('../models/User');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login
);

router.post(
  '/verify-email',
  [
    body('token').trim().notEmpty().withMessage('Verification token is required'),
  ],
  validate,
  authController.verifyEmail
);

router.post(
  '/resend-verification',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
  ],
  validate,
  authController.resendVerificationEmail
);

router.get('/me', protect, authController.getMe);
router.patch(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.updateProfile
);

router.get('/users', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/users/:id/role',
  protect,
  authorize('admin'),
  [
    body('role')
      .isIn(['admin', 'user'])
      .withMessage('Role must be admin or user'),
  ],
  validate,
  authController.updateUserRole
);

router.delete(
  '/users/:id',
  protect,
  authorize('admin'),
  authController.deleteUser
);

module.exports = router;
