const express = require('express');
const { body } = require('express-validator');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getOffers,
  getOffer,
  createOffer,
  updateOffer,
  deleteOffer,
  getTodayOffers,
  getServiceOffers,
  calculateDiscount
} = require('../controllers/offerController');

const router = express.Router();

// Validation rules
const createOfferValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Offer title is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Title must be between 2 and 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 300 })
    .withMessage('Description must be between 10 and 300 characters'),
  body('discountType')
    .isIn(['percentage', 'fixed'])
    .withMessage('Discount type must be percentage or fixed'),
  body('discountValue')
    .isNumeric()
    .withMessage('Discount value must be a number')
    .isFloat({ min: 0 })
    .withMessage('Discount cannot be negative'),
  body('applicableDays')
    .isArray({ min: 1 })
    .withMessage('At least one applicable day must be selected'),
  body('applicableDays.*')
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Invalid day selected'),
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  body('minAmount')
    .optional()
    .isNumeric()
    .withMessage('Minimum amount must be a number')
    .isFloat({ min: 0 })
    .withMessage('Minimum amount cannot be negative'),
  body('maxDiscount')
    .optional()
    .isNumeric()
    .withMessage('Maximum discount must be a number')
    .isFloat({ min: 0 })
    .withMessage('Maximum discount cannot be negative')
];

const updateOfferValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Title must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 300 })
    .withMessage('Description must be between 10 and 300 characters'),
  body('discountType')
    .optional()
    .isIn(['percentage', 'fixed'])
    .withMessage('Discount type must be percentage or fixed'),
  body('discountValue')
    .optional()
    .isNumeric()
    .withMessage('Discount value must be a number')
    .isFloat({ min: 0 })
    .withMessage('Discount cannot be negative'),
  body('applicableDays')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one applicable day must be selected'),
  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date')
];

const calculateDiscountValidation = [
  body('serviceId')
    .notEmpty()
    .withMessage('Service ID is required')
    .isMongoId()
    .withMessage('Invalid service ID'),
  body('price')
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({ min: 0 })
    .withMessage('Price cannot be negative')
];

// Public routes
router.get('/', getOffers);
router.get('/today', getTodayOffers);
router.get('/service/:serviceId', getServiceOffers);
router.post('/calculate', calculateDiscountValidation, calculateDiscount);
router.get('/:id', getOffer);

// Admin only routes
router.post('/', protect, adminOnly, createOfferValidation, createOffer);
router.put('/:id', protect, adminOnly, updateOfferValidation, updateOffer);
router.delete('/:id', protect, adminOnly, deleteOffer);

module.exports = router;
