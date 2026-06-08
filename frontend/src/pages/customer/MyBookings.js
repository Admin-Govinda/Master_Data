import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { appointmentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Scissors,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search,
  RefreshCw
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const MyBookings = () => {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: bookingsData, isLoading, refetch } = useQuery(
    ['myBookings', { status: statusFilter }],
    () => appointmentsAPI.getAppointments({ status: statusFilter }),
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  );

  const cancelMutation = useMutation(
    appointmentsAPI.deleteAppointment,
    {
      onSuccess: () => {
        toast.success('Appointment cancelled successfully');
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to cancel appointment';
        toast.error(message);
      },
    }
  );

  const bookings = bookingsData?.data?.appointments || [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'booked':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'no-show':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'booked':
        return <Calendar className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      case 'no-show':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const handleCancelAppointment = (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      cancelMutation.mutate(id);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = !statusFilter || booking.status === statusFilter;
    const matchesSearch = !searchTerm || 
      booking.service?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">Manage and track your salon appointments</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input"
            >
              <option value="">All Status</option>
              <option value="booked">Booked</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No Show</option>
            </select>
          </div>

          {/* Refresh */}
          <button
            onClick={() => refetch()}
            className="btn btn-outline flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter 
              ? 'Try adjusting your search or filters' 
              : 'You haven\'t made any appointments yet'
            }
          </p>
          {!searchTerm && !statusFilter && (
            <a
              href="/services"
              className="btn btn-primary"
            >
              Book Your First Appointment
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Service Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {booking.service?.name}
                      </h3>
                      <div className="flex items-center space-x-3 text-sm text-gray-600">
                        <span className="capitalize">{booking.service?.category}</span>
                        <span>•</span>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{booking.service?.duration}min</span>
                        </div>
                      </div>
                    </div>
                    <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {getStatusIcon(booking.status)}
                      <span className="capitalize">{booking.status.replace('-', ' ')}</span>
                    </div>
                  </div>

                  {/* Date and Time */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-medium">
                          {format(new Date(booking.date), 'EEEE, MMMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">Time</p>
                        <p className="font-medium">
                          {booking.startTime} - {booking.endTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {booking.notes && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-1">Notes:</p>
                      <p className="text-gray-700">{booking.notes}</p>
                    </div>
                  )}

                  {/* Price and Offer */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span className="font-semibold text-gray-900">
                            ${booking.totalPrice}
                          </span>
                        </div>
                        {booking.discountApplied > 0 && (
                          <div className="text-sm text-green-600">
                            Saved ${booking.discountApplied}
                          </div>
                        )}
                      </div>
                      {booking.offerApplied && (
                        <p className="text-sm text-gray-600 mt-1">
                          Offer: {booking.offerApplied?.title}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      {booking.status === 'booked' && (
                        <>
                          <button
                            onClick={() => handleCancelAppointment(booking._id)}
                            disabled={cancelMutation.isLoading}
                            className="btn btn-outline text-red-600 border-red-200 hover:bg-red-50"
                          >
                            {cancelMutation.isLoading ? 'Cancelling...' : 'Cancel'}
                          </button>
                          <button
                            onClick={() => window.location.href = `/booking/${booking.service._id}`}
                            className="btn btn-outline"
                          >
                            Reschedule
                          </button>
                        </>
                      )}
                      {booking.status === 'completed' && (
                        <button className="btn btn-outline">
                          Book Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      {bookings.length > 0 && (
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'booked').length}
              </div>
              <p className="text-sm text-gray-600">Upcoming</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'completed').length}
              </div>
              <p className="text-sm text-gray-600">Completed</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'cancelled').length}
              </div>
              <p className="text-sm text-gray-600">Cancelled</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                ${bookings
                  .filter(b => b.status === 'completed')
                  .reduce((sum, b) => sum + b.totalPrice, 0)
                  .toFixed(2)}
              </div>
              <p className="text-sm text-gray-600">Total Spent</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
