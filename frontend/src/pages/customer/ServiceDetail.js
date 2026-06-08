import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { servicesAPI, offersAPI } from '../../services/api';
import { 
  ArrowLeft, 
  Clock, 
  DollarSign, 
  Calendar,
  Star,
  Tag,
  ChevronRight,
  CheckCircle,
  Phone,
  Mail
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';

const ServiceDetail = () => {
  const { id } = useParams();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedOffer, setSelectedOffer] = useState(null);

  const { data: serviceData, isLoading: serviceLoading, error: serviceError } = useQuery(
    ['service', id],
    () => servicesAPI.getService(id),
    {
      enabled: !!id,
    }
  );

  const { data: offersData } = useQuery(
    ['serviceOffers', id],
    () => offersAPI.getServiceOffers(id),
    {
      enabled: !!id,
    }
  );

  const { data: discountData } = useQuery(
    ['calculateDiscount', id, serviceData?.data?.service?.price],
    () => offersAPI.calculateDiscount({
      serviceId: id,
      price: serviceData?.data?.service?.price
    }),
    {
      enabled: !!id && !!serviceData?.data?.service?.price,
    }
  );

  const service = serviceData?.data?.service;
  const offers = offersData?.data?.offers || [];
  const discount = discountData?.data;

  if (serviceLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (serviceError || !service) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h2>
          <p className="text-gray-600 mb-8">The service you're looking for doesn't exist or has been removed.</p>
          <Link to="/services" className="btn btn-primary">
            Browse All Services
          </Link>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const minDate = today;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-gray-700">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to="/services" className="hover:text-gray-700">Services</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-gray-900">{service.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Service Header */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{service.name}</h1>
                <div className="flex items-center space-x-4">
                  <span className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full capitalize">
                    {service.category}
                  </span>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">{service.duration} minutes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Media Preview */}
            {service.demoUrl && (
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-6">
                {service.demoType === 'image' ? (
                  <img
                    src={service.demoUrl}
                    alt={service.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-gray-500 text-2xl">▶️</span>
                      </div>
                      <p className="text-gray-500">Video Preview Available</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">About This Service</h2>
              <p className="text-gray-600 leading-relaxed">{service.description}</p>
            </div>

            {/* Additional Images */}
            {service.images && service.images.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Gallery</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {service.images.map((image, index) => (
                    <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={image}
                        alt={`${service.name} ${index + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">Professional Service</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">Expert Stylists</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">Quality Products</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">Satisfaction Guaranteed</span>
              </div>
            </div>
          </div>

          {/* Available Offers */}
          {offers.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Offers</h2>
              <div className="space-y-4">
                {offers.map((offer) => (
                  <div
                    key={offer._id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedOffer?._id === offer._id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedOffer(offer)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{offer.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{offer.description}</p>
                        <div className="flex items-center space-x-4">
                          <span className="text-lg font-bold text-primary">
                            {offer.discountType === 'percentage' ? `${offer.discountValue}%` : `$${offer.discountValue}`} OFF
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {offer.applicableDays.map((day) => (
                              <span
                                key={day}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                              >
                                {day.slice(0, 3)}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Booking Card */}
          <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-4">
            <div className="space-y-4">
              {/* Price */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Original Price</span>
                  <span className="text-lg font-semibold text-gray-900">${service.price}</span>
                </div>
                {discount?.discount > 0 && (
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-green-600">Discount</span>
                    <span className="text-lg font-semibold text-green-600">-${discount.discount}</span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total Price</span>
                    <span className="text-2xl font-bold text-primary">
                      ${discount?.finalPrice || service.price}
                    </span>
                  </div>
                </div>
              </div>

              {/* Date Selection */}
              <div>
                <label className="label">Select Date</label>
                <input
                  type="date"
                  min={minDate}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input w-full"
                />
              </div>

              {/* Book Button */}
              <Link
                to={`/booking/${service._id}`}
                state={{
                  selectedDate,
                  selectedOffer: selectedOffer?._id
                }}
                className="btn btn-primary w-full py-3 text-lg"
              >
                <Calendar className="inline-block h-5 w-5 mr-2" />
                Book Appointment
              </Link>

              {/* Contact Info */}
              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>(555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>info@salonpro.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Service Info */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Service Details</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Category</span>
                <span className="font-medium capitalize">{service.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Duration</span>
                <span className="font-medium">{service.duration} minutes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Price</span>
                <span className="font-medium">${service.price}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
