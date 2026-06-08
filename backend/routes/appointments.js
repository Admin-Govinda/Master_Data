const express = require('express');
const { body } = require('express-validator');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  getAvailableSlots,
  getDashboardStats
} = require('../controllers/appointmentController');

const router = express.Router();

// Validation rules
const createAppointmentValidation = [
  body('serviceId')
    .notEmpty()
    .withMessage('Service ID is required')
    .isMongoId()
    .withMessage('Invalid service ID'),
  body('date')
    .isISO8601()
    .withMessage('Date must be a valid date')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        throw new Error('Date cannot be in the past');
      }
      return true;
    }),
  body('startTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  body('offerId')
    .optional()
    .isMongoId()
    .withMessage('Invalid offer ID')
];

const updateAppointmentValidation = [
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be a valid date'),
  body('startTime')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),
  body('status')
    .optional()
    .isIn(['booked', 'completed', 'cancelled', 'no-show'])
    .withMessage('Invalid status'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

// Public routes
router.get('/available-slots', getAvailableSlots);

// Protected routes
router.get('/', protect, getAppointments);
router.get('/dashboard', protect, adminOnly, getDashboardStats);
router.get('/:id', protect, getAppointment);
router.post('/', protect, createAppointmentValidation, createAppointment);
router.put('/:id', protect, updateAppointmentValidation, updateAppointment);
router.delete('/:id', protect, deleteAppointment);

module.exports = router;
