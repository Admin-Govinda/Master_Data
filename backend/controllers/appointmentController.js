const { validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Offer = require('../models/Offer');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private (Admin sees all, User sees own)
const getAppointments = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      date,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    let query = {};
    
    // If user is not admin, only show their appointments
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    if (status) {
      query.status = status;
    }

    if (date) {
      query.date = new Date(date);
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const appointments = await Appointment.find(query)
      .populate('user', 'name email phone')
      .populate('service', 'name price duration')
      .populate('offerApplied', 'title discountType discountValue')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await Appointment.countDocuments(query);

    res.status(200).json({
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // If user is not admin, only show their appointments
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const appointment = await Appointment.findOne(query)
      .populate('user', 'name email phone')
      .populate('service', 'name price duration')
      .populate('offerApplied', 'title discountType discountValue');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ message: 'Server error fetching appointment' });
  }
};

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { serviceId, date, startTime, notes, offerId } = req.body;

    // Get service details
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (!service.isActive) {
      return res.status(400).json({ message: 'Service is not available' });
    }

    // Calculate end time based on service duration
    const startDateTime = new Date(`2000-01-01T${startTime}:00`);
    const endDateTime = new Date(startDateTime.getTime() + service.duration * 60000);
    const endTime = endDateTime.toTimeString().slice(0, 5);

    // Check if time slot is available
    const isAvailable = await Appointment.isTimeSlotAvailable(
      new Date(date),
      startTime,
      endTime
    );

    if (!isAvailable) {
      return res.status(400).json({ message: 'Time slot is not available' });
    }

    // Calculate pricing
    let totalPrice = service.price;
    let discountApplied = 0;
    let offerApplied = null;

    if (offerId) {
      const offer = await Offer.findById(offerId);
      if (offer && offer.isActive) {
        // Check if offer is valid for this service and date
        const appointmentDay = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
        const isValidDay = offer.applicableDays.includes(appointmentDay);
        const isValidDate = new Date() >= offer.startDate && new Date() <= offer.endDate;
        const isValidService = offer.isApplicableToAllServices || 
          offer.applicableServices.includes(serviceId);

        if (isValidDay && isValidDate && isValidService && totalPrice >= offer.minAmount) {
          if (offer.discountType === 'percentage') {
            discountApplied = (totalPrice * offer.discountValue) / 100;
            if (offer.maxDiscount && discountApplied > offer.maxDiscount) {
              discountApplied = offer.maxDiscount;
            }
          } else {
            discountApplied = offer.discountValue;
          }
          totalPrice -= discountApplied;
          offerApplied = offerId;
        }
      }
    }

    // Create appointment
    const appointment = await Appointment.create({
      user: req.user._id,
      service: serviceId,
      date: new Date(date),
      startTime,
      endTime,
      totalPrice,
      discountApplied,
      offerApplied,
      notes: notes || ''
    });

    // Populate and return
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('user', 'name email phone')
      .populate('service', 'name price duration')
      .populate('offerApplied', 'title discountType discountValue');

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: populatedAppointment
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ message: 'Server error creating appointment' });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    let query = { _id: req.params.id };
    
    // If user is not admin, only allow updating their own appointments
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const appointment = await Appointment.findOne(query);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Prevent updating completed or cancelled appointments
    if (['completed', 'cancelled'].includes(appointment.status)) {
      return res.status(400).json({ 
        message: 'Cannot update completed or cancelled appointments' 
      });
    }

    const { date, startTime, status, notes } = req.body;

    // If updating time slot, check availability
    if (date && startTime) {
      const service = await Service.findById(appointment.service);
      const startDateTime = new Date(`2000-01-01T${startTime}:00`);
      const endDateTime = new Date(startDateTime.getTime() + service.duration * 60000);
      const endTime = endDateTime.toTimeString().slice(0, 5);

      const isAvailable = await Appointment.isTimeSlotAvailable(
        new Date(date),
        startTime,
        endTime,
        appointment._id
      );

      if (!isAvailable) {
        return res.status(400).json({ message: 'Time slot is not available' });
      }

      appointment.date = new Date(date);
      appointment.startTime = startTime;
      appointment.endTime = endTime;
    }

    if (status) {
      appointment.status = status;
    }

    if (notes !== undefined) {
      appointment.notes = notes;
    }

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('user', 'name email phone')
      .populate('service', 'name price duration')
      .populate('offerApplied', 'title discountType discountValue');

    res.status(200).json({
      message: 'Appointment updated successfully',
      appointment: populatedAppointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Server error updating appointment' });
  }
};

// @desc    Delete appointment (cancel)
// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // If user is not admin, only allow cancelling their own appointments
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const appointment = await Appointment.findOne(query);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Prevent deleting completed appointments
    if (appointment.status === 'completed') {
      return res.status(400).json({ 
        message: 'Cannot delete completed appointments' 
      });
    }

    // Soft delete by marking as cancelled
    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({
      message: 'Appointment cancelled successfully'
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ message: 'Server error cancelling appointment' });
  }
};

// @desc    Get available time slots for a date
// @route   GET /api/appointments/available-slots
// @access  Public
const getAvailableSlots = async (req, res) => {
  try {
    const { date, serviceId } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    // Get service duration if serviceId is provided
    let serviceDuration = 60; // Default 60 minutes
    if (serviceId) {
      const service = await Service.findById(serviceId);
      if (service) {
        serviceDuration = service.duration;
      }
    }

    // Generate time slots (9 AM to 6 PM, 30-minute intervals)
    const slots = [];
    const startHour = 9;
    const endHour = 18;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const startDateTime = new Date(`2000-01-01T${startTime}:00`);
        const endDateTime = new Date(startDateTime.getTime() + serviceDuration * 60000);
        const endTime = endDateTime.toTimeString().slice(0, 5);

        // Check if slot is available
        const isAvailable = await Appointment.isTimeSlotAvailable(
          new Date(date),
          startTime,
          endTime
        );

        if (isAvailable && endDateTime.getHours() < endHour) {
          slots.push({
            startTime,
            endTime,
            available: true
          });
        }
      }
    }

    res.status(200).json({ slots });
  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({ message: 'Server error fetching available slots' });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/appointments/dashboard
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Total appointments
    const totalAppointments = await Appointment.countDocuments();
    
    // Today's appointments
    const todayAppointments = await Appointment.countDocuments({
      date: {
        $gte: new Date(today.toDateString()),
        $lt: new Date(today.toDateString()).setDate(today.getDate() + 1)
      }
    });

    // This month's appointments
    const monthAppointments = await Appointment.countDocuments({
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    // Revenue calculations
    const totalRevenue = await Appointment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const monthRevenue = await Appointment.aggregate([
      { 
        $match: { 
          status: 'completed',
          date: { $gte: startOfMonth, $lte: endOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    // Status breakdown
    const statusBreakdown = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Recent appointments
    const recentAppointments = await Appointment.find()
      .populate('user', 'name')
      .populate('service', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      stats: {
        totalAppointments,
        todayAppointments,
        monthAppointments,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthRevenue: monthRevenue[0]?.total || 0,
        statusBreakdown: statusBreakdown.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      },
      recentAppointments
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard stats' });
  }
};

module.exports = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  getAvailableSlots,
  getDashboardStats
};
