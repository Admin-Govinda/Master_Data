import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { useForm } from 'react-hook-form';
import { servicesAPI, appointmentsAPI, offersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  Calendar,
  CheckCircle,
  AlertCircle,
  Loader
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format, addDays, isWeekend } from 'date-fns';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  
  const [selectedDate, setSelectedDate] = useState(
    location.state?.selectedDate || ''
  );
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedOffer, setSelectedOffer] = useState(
    location.state?.selectedOffer || null
  );
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm();

  const watchedDate = watch('date');

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/booking/${id}` } });
    }
  }, [isAuthenticated, navigate, id]);

  // Get service details
  const { data: serviceData, isLoading: serviceLoading } = useQuery(
    ['service', id],
    () => servicesAPI.getService(id),
    {
      enabled: !!id && isAuthenticated,
    }
  );

  // Get available time slots
  const { data: slotsData, isLoading: slotsLoading } = useQuery(
    ['availableSlots', selectedDate, id],
    () => appointmentsAPI.getAvailableSlots({
      date: selectedDate,
      serviceId: id
    }),
    {
      enabled: !!selectedDate && !!id && isAuthenticated,
    }
  );

  // Get offers for this service
  const { data: offersData } = useQuery(
    ['serviceOffers', id],
    () => offersAPI.getServiceOffers(id),
    {
      enabled: !!id && isAuthenticated,
    }
  );

  // Calculate discount
  const { data: discountData } = useQuery(
    ['calculateDiscount', id, serviceData?.data?.service?.price, selectedOffer],
    () => offersAPI.calculateDiscount({
      serviceId: id,
      price: serviceData?.data?.service?.price
    }),
    {
      enabled: !!id && !!serviceData?.data?.service?.price && isAuthenticated,
    }
  );

  // Create appointment mutation
  const createAppointmentMutation = useMutation(
    appointmentsAPI.createAppointment,
    {
      onSuccess: (response) => {
        toast.success('Appointment booked successfully!');
        navigate('/my-bookings');
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to book appointment';
        toast.error(message);
      },
    }
  );

  const service = serviceData?.data?.service;
  const availableSlots = slotsData?.data?.slots || [];
  const offers = offersData?.data?.offers || [];
  const discount = discountData?.data;

  // Generate date options (next 14 days)
  const generateDateOptions = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = addDays(today, i);
      // Skip weekends if needed (optional)
      dates.push(date);
    }
    
    return dates;
  };

  const onSubmit = (data) => {
    if (!selectedTime) {
      toast.error('Please select a time slot');
      return;
    }

    const appointmentData = {
      serviceId: id,
      date: data.date,
      startTime: selectedTime,
      notes: data.notes || '',
      offerId: selectedOffer
    };

    createAppointmentMutation.mutate(appointmentData);
  };

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  if (serviceLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h2>
          <Link to="/services" className="btn btn-primary">
            Browse All Services
          </Link>
        </div>
      </div>
    );
  }

  const dateOptions = generateDateOptions();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          to={`/services/${id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Service
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
        <p className="text-gray-600 mt-2">Complete the steps below to book your appointment</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${step >= 1 ? 'text-primary' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 1 ? 'bg-primary text-white' : 'bg-gray-200'
            }`}>
              1
            </div>
            <span className="ml-2">Select Date & Time</span>
          </div>
          <div className={`w-16 h-1 ${step >= 2 ? 'bg-primary' : 'bg-gray-200'}`} />
          <div className={`flex items-center ${step >= 2 ? 'text-primary' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 2 ? 'bg-primary text-white' : 'bg-gray-200'
            }`}>
              2
            </div>
            <span className="ml-2">Confirm Details</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Date & Time Selection */}
            {step === 1 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Date & Time</h2>
                
                {/* Date Selection */}
                <div className="mb-6">
                  <label className="label">Select Date</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {dateOptions.map((date) => {
                      const dateStr = format(date, 'yyyy-MM-dd');
                      const isSelected = selectedDate === dateStr;
                      const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                      
                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => {
                            setSelectedDate(dateStr);
                            setValue('date', dateStr);
                            setSelectedTime('');
                          }}
                          className={`p-3 rounded-lg border text-center transition-colors ${
                            isSelected
                              ? 'border-primary bg-primary text-white'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-sm font-medium">
                            {format(date, 'EEE')}
                          </div>
                          <div className="text-lg font-bold">
                            {format(date, 'd')}
                          </div>
                          <div className="text-xs">
                            {format(date, 'MMM')}
                          </div>
                          {isToday && (
                            <div className="text-xs mt-1">Today</div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    {...register('date', { required: 'Date is required' })}
                    type="hidden"
                    value={selectedDate}
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
                  )}
                </div>

                {/* Time Selection */}
                {selectedDate && (
                  <div>
                    <label className="label">Select Time</label>
                    {slotsLoading ? (
                      <div className="flex justify-center py-8">
                        <LoadingSpinner />
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <AlertCircle className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                        <p>No available time slots for this date</p>
                        <p className="text-sm">Please select another date</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot.startTime}
                            type="button"
                            onClick={() => setSelectedTime(slot.startTime)}
                            disabled={!slot.available}
                            className={`p-3 rounded-lg border text-center transition-colors ${
                              !slot.available
                                ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                                : selectedTime === slot.startTime
                                ? 'border-primary bg-primary text-white'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="font-medium">{slot.startTime}</div>
                            <div className="text-xs">to {slot.endTime}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Continue Button */}
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDate && selectedTime) {
                        setStep(2);
                      } else {
                        toast.error('Please select both date and time');
                      }
                    }}
                    disabled={!selectedDate || !selectedTime}
                    className="btn btn-primary"
                  >
                    Continue to Details
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Confirmation */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Selected Date & Time */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Appointment Details</h2>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Service</span>
                      <span className="font-medium">{service.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Date</span>
                      <span className="font-medium">
                        {selectedDate && format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Time</span>
                      <span className="font-medium">{selectedTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-medium">{service.duration} minutes</span>
                    </div>
                  </div>
                </div>

                {/* Offers */}
                {offers.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Offers</h3>
                    <div className="space-y-3">
                      <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="offer"
                          checked={!selectedOffer}
                          onChange={() => setSelectedOffer(null)}
                          className="mr-3"
                        />
                        <div className="flex-1">
                          <div className="font-medium">No Offer</div>
                          <div className="text-sm text-gray-600">Pay full price</div>
                        </div>
                      </label>
                      {offers.map((offer) => (
                        <label
                          key={offer._id}
                          className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                        >
                          <input
                            type="radio"
                            name="offer"
                            checked={selectedOffer === offer._id}
                            onChange={() => setSelectedOffer(offer._id)}
                            className="mr-3"
                          />
                          <div className="flex-1">
                            <div className="font-medium">{offer.title}</div>
                            <div className="text-sm text-gray-600">{offer.description}</div>
                            <div className="text-sm font-medium text-primary mt-1">
                              {offer.discountType === 'percentage' ? `${offer.discountValue}%` : `$${offer.discountValue}`} OFF
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes (Optional)</h3>
                  <textarea
                    {...register('notes')}
                    rows={4}
                    placeholder="Any special requests or preferences..."
                    className="input w-full resize-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn btn-outline"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={createAppointmentMutation.isLoading}
                    className="btn btn-primary"
                  >
                    {createAppointmentMutation.isLoading ? (
                      <div className="flex items-center">
                        <Loader className="h-4 w-4 mr-2 animate-spin" />
                        Booking...
                      </div>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Service Summary */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Service Summary</h3>
              <div className="space-y-4">
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  {service.demoUrl ? (
                    service.demoType === 'image' ? (
                      <img
                        src={service.demoUrl}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-gray-500">Video Preview</span>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-gray-500 text-2xl">✂️</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900">{service.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Category</span>
                    <span className="font-medium capitalize">{service.category}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-medium">{service.duration} min</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Price Details</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Service Price</span>
                  <span className="font-medium">${service.price}</span>
                </div>
                {discount?.discount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-green-600">Discount Applied</span>
                    <span className="font-medium text-green-600">-${discount.discount}</span>
                  </div>
                )}
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-primary">
                      ${discount?.finalPrice || service.price}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Need Help?</h3>
              <p className="text-sm text-gray-600 mb-3">
                Contact us if you have any questions about your booking.
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <span>📞</span>
                  <span>(555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <span>📧</span>
                  <span>info@salonpro.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Booking;
