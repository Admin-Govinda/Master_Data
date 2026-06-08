const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: [true, 'Service is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  status: {
    type: String,
    enum: ['booked', 'completed', 'cancelled', 'no-show'],
    default: 'booked'
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountApplied: {
    type: Number,
    default: 0
  },
  offerApplied: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer',
    default: null
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  reminderSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index to prevent double booking
appointmentSchema.index({ date: 1, startTime: 1, endTime: 1 }, { unique: true });

// Index for user appointments
appointmentSchema.index({ user: 1, date: -1 });

// Index for status filtering
appointmentSchema.index({ status: 1 });

// Validate that end time is after start time
appointmentSchema.pre('save', function(next) {
  const start = new Date(`2000-01-01T${this.startTime}:00`);
  const end = new Date(`2000-01-01T${this.endTime}:00`);
  
  if (end <= start) {
    const error = new Error('End time must be after start time');
    return next(error);
  }
  next();
});

// Static method to check time slot availability
appointmentSchema.statics.isTimeSlotAvailable = async function(date, startTime, endTime, excludeId = null) {
  const query = {
    date: new Date(date),
    status: { $in: ['booked'] },
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  const conflictingAppointment = await this.findOne(query);
  return !conflictingAppointment;
};

module.exports = mongoose.model('Appointment', appointmentSchema);
