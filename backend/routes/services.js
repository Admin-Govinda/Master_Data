const express = require('express');
const { body } = require('express-validator');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getCategories,
  getPopularServices
} = require('../controllers/serviceController');

const router = express.Router();

// Validation rules
const createServiceValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('category')
    .isIn(['hair', 'nails', 'skin', 'makeup', 'spa', 'other'])
    .withMessage('Invalid category'),
  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({ min: 0 })
    .withMessage('Price cannot be negative'),
  body('duration')
    .isInt({ min: 15 })
    .withMessage('Duration must be at least 15 minutes'),
  body('demoType')
    .optional()
    .isIn(['image', 'video'])
    .withMessage('Demo type must be image or video')
];

const updateServiceValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('category')
    .optional()
    .isIn(['hair', 'nails', 'skin', 'makeup', 'spa', 'other'])
    .withMessage('Invalid category'),
  body('price')
    .optional()
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({ min: 0 })
    .withMessage('Price cannot be negative'),
  body('duration')
    .optional()
    .isInt({ min: 15 })
    .withMessage('Duration must be at least 15 minutes'),
  body('demoType')
    .optional()
    .isIn(['image', 'video'])
    .withMessage('Demo type must be image or video')
];

// Public routes
router.get('/', getServices);
router.get('/popular', getPopularServices);
router.get('/categories', getCategories);
router.get('/:id', getService);

// Admin only routes
router.post('/', protect, adminOnly, createServiceValidation, createService);
router.put('/:id', protect, adminOnly, updateServiceValidation, updateService);
router.delete('/:id', protect, adminOnly, deleteService);

module.exports = router;
