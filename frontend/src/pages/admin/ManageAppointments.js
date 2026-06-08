import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { appointmentsAPI } from '../../services/api';
import { 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Eye,
  Edit,
  DollarSign
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ManageAppointments = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const queryClient = useQueryClient();

  const { data: appointmentsData, isLoading, refetch } = useQuery(
    ['adminAppointments', { search: searchTerm, status: statusFilter, date: dateFilter }],
    () => appointmentsAPI.getAppointments({ search: searchTerm, status: statusFilter, date: dateFilter }),
    {
      staleTime: 2 * 60 * 1000,
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => appointmentsAPI.updateAppointment(id, data),
    {
      onSuccess: () => {
        toast.success('Appointment updated successfully');
        setShowDetailsModal(false);
        setSelectedAppointment(null);
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to update appointment';
        toast.error(message);
      },
    }
  );

  const deleteMutation = useMutation(
    appointmentsAPI.deleteAppointment,
    {
      onSuccess: () => {
        toast.success('Appointment cancelled successfully');
        setShowDetailsModal(false);
        setSelectedAppointment(null);
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to cancel appointment';
        toast.error(message);
      },
    }
  );

  const appointments = appointmentsData?.data?.appointments || [];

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

  const handleStatusUpdate = (newStatus) => {
    if (!selectedAppointment) return;
    
    updateMutation.mutate({
      id: selectedAppointment._id,
      data: { status: newStatus }
    });
  };

  const handleCancel = () => {
    if (!selectedAppointment) return;
    
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      deleteMutation.mutate(selectedAppointment._id);
    }
  };

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = !searchTerm || 
      appointment.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.service?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || appointment.status === statusFilter;
    const matchesDate = !dateFilter || 
      format(new Date(appointment.date), 'yyyy-MM-dd') === dateFilter;
    return matchesSearch && matchesStatus && matchesDate;
  });

  const AppointmentDetailsModal = () => {
    if (!selectedAppointment) return null;

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4">
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setShowDetailsModal(false)} />
          
          <div className="relative bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Appointment Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Customer Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium">{selectedAppointment.user?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedAppointment.user?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{selectedAppointment.user?.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedAppointment.status)}`}>
                      {getStatusIcon(selectedAppointment.status)}
                      <span className="capitalize">{selectedAppointment.status.replace('-', ' ')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Service Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Service</p>
                    <p className="font-medium">{selectedAppointment.service?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-medium capitalize">{selectedAppointment.service?.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-medium">{selectedAppointment.service?.duration} minutes</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Base Price</p>
                    <p className="font-medium">${selectedAppointment.service?.price}</p>
                  </div>
                </div>
              </div>

              {/* Appointment Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Appointment Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedAppointment.date), 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="font-medium">
                      {selectedAppointment.startTime} - {selectedAppointment.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Price</p>
                    <p className="font-medium text-lg">${selectedAppointment.totalPrice}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Discount Applied</p>
                    <p className="font-medium text-green-600">
                      {selectedAppointment.discountApplied > 0 ? `-$${selectedAppointment.discountApplied}` : 'None'}
                    </p>
                  </div>
                </div>
                
                {selectedAppointment.notes && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Notes</p>
                    <p className="font-medium">{selectedAppointment.notes}</p>
                  </div>
                )}

                {selectedAppointment.offerApplied && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Applied Offer</p>
                    <p className="font-medium">{selectedAppointment.offerApplied?.title}</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedAppointment.status === 'booked' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate('completed')}
                        disabled={updateMutation.isLoading}
                        className="btn btn-primary"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Mark Completed
                      </button>
                      <button
                        onClick={() => handleStatusUpdate('no-show')}
                        disabled={updateMutation.isLoading}
                        className="btn btn-outline"
                      >
                        <AlertCircle className="h-4 w-4 mr-2" />
                        Mark No-Show
                      </button>
                      <button
                        onClick={handleCancel}
                        disabled={deleteMutation.isLoading}
                        className="btn btn-outline text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Cancel
                      </button>
                    </>
                  )}
                  
                  {selectedAppointment.status === 'completed' && (
                    <button
                      onClick={() => handleStatusUpdate('booked')}
                      disabled={updateMutation.isLoading}
                      className="btn btn-outline"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Reopen Appointment
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Appointments</h1>
          <p className="text-gray-600 mt-2">View and manage all salon appointments</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by customer, service..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>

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

          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input"
            />
          </div>

          <button
            onClick={() => refetch()}
            className="btn btn-outline flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-lg shadow-sm border">
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter || dateFilter 
                ? 'Try adjusting your search or filters' 
                : 'There are no appointments scheduled'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.user?.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {appointment.user?.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.service?.name}
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {appointment.service?.category} • {appointment.service?.duration}min
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {format(new Date(appointment.date), 'MMM d, yyyy')}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {appointment.startTime} - {appointment.endTime}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <DollarSign className="h-4 w-4 mr-1" />
                        {appointment.totalPrice}
                      </div>
                      {appointment.discountApplied > 0 && (
                        <div className="text-xs text-green-600">
                          Saved ${appointment.discountApplied}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                        {getStatusIcon(appointment.status)}
                        <span className="capitalize">{appointment.status.replace('-', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleViewDetails(appointment)}
                          className="text-primary hover:text-primary-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <AppointmentDetailsModal />
    </div>
  );
};

export default ManageAppointments;
