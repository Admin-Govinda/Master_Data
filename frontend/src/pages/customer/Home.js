import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { servicesAPI, offersAPI } from '../../services/api';
import { 
  Scissors, 
  Clock, 
  DollarSign, 
  Star, 
  ChevronRight,
  Calendar,
  Phone,
  MapPin,
  Sparkles
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';

const Home = () => {
  const { data: popularServices, isLoading: servicesLoading } = useQuery(
    'popularServices',
    () => servicesAPI.getPopularServices(6),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: todayOffers, isLoading: offersLoading } = useQuery(
    'todayOffers',
    offersAPI.getTodayOffers,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const features = [
    {
      icon: Calendar,
      title: 'Easy Booking',
      description: 'Book appointments online in just a few clicks',
    },
    {
      icon: Clock,
      title: 'Flexible Scheduling',
      description: 'Choose from available time slots that work for you',
    },
    {
      icon: DollarSign,
      title: 'Best Prices',
      description: 'Competitive pricing with regular discounts and offers',
    },
    {
      icon: Sparkles,
      title: 'Expert Service',
      description: 'Professional stylists and beauticians at your service',
    },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary/10 to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Transform Your
                <span className="text-primary"> Beauty</span> Experience
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Discover premium salon services with expert professionals. 
                Book appointments, explore services, and enjoy exclusive offers - all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/services"
                  className="btn btn-primary py-3 px-8 text-lg inline-flex items-center justify-center"
                >
                  Explore Services
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/booking"
                  className="btn btn-outline py-3 px-8 text-lg inline-flex items-center justify-center"
                >
                  Book Now
                  <Calendar className="ml-2 h-5 w-5" />
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary/20 to-purple-100 rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <Scissors className="h-8 w-8 text-primary mb-3" />
                    <h3 className="font-semibold text-gray-900">Hair Services</h3>
                    <p className="text-sm text-gray-600 mt-1">Cuts, styling & coloring</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <Sparkles className="h-8 w-8 text-primary mb-3" />
                    <h3 className="font-semibold text-gray-900">Beauty Treatments</h3>
                    <p className="text-sm text-gray-600 mt-1">Skincare & makeup</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <div className="h-8 w-8 bg-primary/20 rounded-lg mb-3"></div>
                    <h3 className="font-semibold text-gray-900">Nail Art</h3>
                    <p className="text-sm text-gray-600 mt-1">Manicures & pedicures</p>
                  </div>
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <div className="h-8 w-8 bg-primary/20 rounded-lg mb-3"></div>
                    <h3 className="font-semibold text-gray-900">Spa Services</h3>
                    <p className="text-sm text-gray-600 mt-1">Relaxation & therapy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Offers */}
      {todayOffers?.data?.offers && todayOffers.data.offers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Today's Special Offers</h2>
            <p className="text-lg text-gray-600">Don't miss out on these amazing deals!</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {todayOffers.data.offers.map((offer) => (
              <div key={offer._id} className="bg-gradient-to-br from-primary/5 to-purple-50 border border-primary/20 rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-12 -mt-12"></div>
                <div className="relative">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{offer.title}</h3>
                  <p className="text-gray-600 mb-4">{offer.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-primary">
                        {offer.discountType === 'percentage' ? `${offer.discountValue}%` : `$${offer.discountValue}`}
                      </span>
                      <span className="text-sm text-gray-500">OFF</span>
                    </div>
                    <Link
                      to="/services"
                      className="btn btn-primary btn-sm"
                    >
                      Book Now
                    </Link>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {offer.applicableDays.map((day) => (
                      <span
                        key={day}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                      >
                        {day.slice(0, 3)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popular Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Services</h2>
          <p className="text-lg text-gray-600">Our most sought-after treatments</p>
        </div>

        {servicesLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularServices?.data?.services?.map((service) => (
              <div key={service._id} className="card p-6 hover:shadow-lg transition-shadow">
                {service.demoUrl ? (
                  <div className="aspect-video bg-gray-200 rounded-lg mb-4 overflow-hidden">
                    {service.demoType === 'image' ? (
                      <img
                        src={service.demoUrl}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-300">
                        <span className="text-gray-500">Video Preview</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                    <Scissors className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full capitalize">
                      {service.category}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm line-clamp-2">{service.description}</p>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">${service.price}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{service.duration}min</span>
                      </div>
                    </div>
                  </div>
                  
                  <Link
                    to={`/services/${service._id}`}
                    className="btn btn-outline w-full"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/services"
            className="btn btn-primary inline-flex items-center"
          >
            View All Services
            <ChevronRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose SalonPro?</h2>
            <p className="text-lg text-gray-600">Experience the difference with our premium services</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Look?</h2>
          <p className="text-xl mb-8 text-primary-100">
            Book your appointment today and let our experts work their magic
          </p>
          <Link
            to="/services"
            className="btn bg-white text-primary hover:bg-gray-100 py-3 px-8 text-lg inline-flex items-center"
          >
            Get Started
            <ChevronRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Contact Info */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-gray-50 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Call Us</h3>
                <p className="text-gray-600">(555) 123-4567</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Visit Us</h3>
                <p className="text-gray-600">123 Beauty Street, New York</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Hours</h3>
                <p className="text-gray-600">Mon-Sat: 9AM-6PM</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
