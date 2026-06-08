const { validationResult } = require('express-validator');
const Offer = require('../models/Offer');

// @desc    Get all active offers
// @route   GET /api/offers
// @access  Public
const getOffers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      active = true,
      day,
      serviceId
    } = req.query;

    // Build query
    const query = {};
    
    if (active === 'true') {
      query.isActive = true;
      query.startDate = { $lte: new Date() };
      query.endDate = { $gte: new Date() };
    }

    if (day) {
      query.applicableDays = day;
    }

    if (serviceId) {
      query.$or = [
        { applicableServices: serviceId },
        { isApplicableToAllServices: true }
      ];
    }

    // Execute query with pagination
    const offers = await Offer.find(query)
      .populate('applicableServices', 'name price')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await Offer.countDocuments(query);

    res.status(200).json({
      offers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({ message: 'Server error fetching offers' });
  }
};

// @desc    Get single offer
// @route   GET /api/offers/:id
// @access  Public
const getOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id)
      .populate('applicableServices', 'name price');

    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    res.status(200).json({ offer });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({ message: 'Server error fetching offer' });
  }
};

// @desc    Create new offer
// @route   POST /api/offers
// @access  Private (Admin only)
const createOffer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      discountType,
      discountValue,
      applicableDays,
      applicableServices,
      isApplicableToAllServices,
      minAmount,
      maxDiscount,
      startDate,
      endDate,
      bannerImage
    } = req.body;

    const offer = await Offer.create({
      title,
      description,
      discountType,
      discountValue,
      applicableDays,
      applicableServices: applicableServices || [],
      isApplicableToAllServices: isApplicableToAllServices || false,
      minAmount: minAmount || 0,
      maxDiscount: maxDiscount || null,
      startDate,
      endDate,
      bannerImage: bannerImage || ''
    });

    const populatedOffer = await Offer.findById(offer._id)
      .populate('applicableServices', 'name price');

    res.status(201).json({
      message: 'Offer created successfully',
      offer: populatedOffer
    });
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ message: 'Server error creating offer' });
  }
};

// @desc    Update offer
// @route   PUT /api/offers/:id
// @access  Private (Admin only)
const updateOffer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('applicableServices', 'name price');

    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    res.status(200).json({
      message: 'Offer updated successfully',
      offer
    });
  } catch (error) {
    console.error('Update offer error:', error);
    res.status(500).json({ message: 'Server error updating offer' });
  }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
// @access  Private (Admin only)
const deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);

    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    res.status(200).json({
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(500).json({ message: 'Server error deleting offer' });
  }
};

// @desc    Get offers for today
// @route   GET /api/offers/today
// @access  Public
const getTodayOffers = async (req, res) => {
  try {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    
    const offers = await Offer.find({
      isActive: true,
      applicableDays: today,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    }).populate('applicableServices', 'name price');

    res.status(200).json({ offers });
  } catch (error) {
    console.error('Get today offers error:', error);
    res.status(500).json({ message: 'Server error fetching today offers' });
  }
};

// @desc    Get applicable offers for a service
// @route   GET /api/offers/service/:serviceId
// @access  Public
const getServiceOffers = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    
    const offers = await Offer.find({
      isActive: true,
      applicableDays: today,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() },
      $or: [
        { applicableServices: serviceId },
        { isApplicableToAllServices: true }
      ]
    }).populate('applicableServices', 'name price');

    res.status(200).json({ offers });
  } catch (error) {
    console.error('Get service offers error:', error);
    res.status(500).json({ message: 'Server error fetching service offers' });
  }
};

// @desc    Calculate discount for a service
// @route   POST /api/offers/calculate
// @access  Public
const calculateDiscount = async (req, res) => {
  try {
    const { serviceId, price } = req.body;
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    
    const offers = await Offer.find({
      isActive: true,
      applicableDays: today,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() },
      $or: [
        { applicableServices: serviceId },
        { isApplicableToAllServices: true }
      ]
    });

    let bestDiscount = 0;
    let bestOffer = null;

    for (const offer of offers) {
      let discount = 0;
      
      if (offer.discountType === 'percentage') {
        discount = (price * offer.discountValue) / 100;
        if (offer.maxDiscount && discount > offer.maxDiscount) {
          discount = offer.maxDiscount;
        }
      } else {
        discount = offer.discountValue;
      }

      if (price >= offer.minAmount && discount > bestDiscount) {
        bestDiscount = discount;
        bestOffer = offer;
      }
    }

    res.status(200).json({
      originalPrice: price,
      discount: bestDiscount,
      finalPrice: price - bestDiscount,
      offer: bestOffer
    });
  } catch (error) {
    console.error('Calculate discount error:', error);
    res.status(500).json({ message: 'Server error calculating discount' });
  }
};

module.exports = {
  getOffers,
  getOffer,
  createOffer,
  updateOffer,
  deleteOffer,
  getTodayOffers,
  getServiceOffers,
  calculateDiscount
};
