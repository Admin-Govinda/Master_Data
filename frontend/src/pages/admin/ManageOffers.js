import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { offersAPI, servicesAPI } from '../../services/api';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Tag,
  Calendar,
  Percent,
  DollarSign,
  RefreshCw
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ManageOffers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    applicableDays: ['Monday'],
    applicableServices: [],
    isApplicableToAllServices: false,
    minAmount: '',
    maxDiscount: '',
    startDate: '',
    endDate: '',
    bannerImage: ''
  });

  const queryClient = useQueryClient();

  const { data: offersData, isLoading, refetch } = useQuery(
    ['adminOffers', { search: searchTerm, active: statusFilter }],
    () => offersAPI.getOffers({ search: searchTerm, active: statusFilter }),
    {
      staleTime: 2 * 60 * 1000,
    }
  );

  const { data: servicesData } = useQuery(
    'services',
    () => servicesAPI.getServices(),
    {
      staleTime: 10 * 60 * 1000,
    }
  );

  const createMutation = useMutation(
    offersAPI.createOffer,
    {
      onSuccess: () => {
        toast.success('Offer created successfully');
        setShowAddModal(false);
        resetForm();
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to create offer';
        toast.error(message);
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => offersAPI.updateOffer(id, data),
    {
      onSuccess: () => {
        toast.success('Offer updated successfully');
        setEditingOffer(null);
        resetForm();
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to update offer';
        toast.error(message);
      },
    }
  );

  const deleteMutation = useMutation(
    offersAPI.deleteOffer,
    {
      onSuccess: () => {
        toast.success('Offer deleted successfully');
        refetch();
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to delete offer';
        toast.error(message);
      },
    }
  );

  const offers = offersData?.data?.offers || [];
  const services = servicesData?.data?.services || [];

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      discountType: 'percentage',
      discountValue: '',
      applicableDays: ['Monday'],
      applicableServices: [],
      isApplicableToAllServices: false,
      minAmount: '',
      maxDiscount: '',
      startDate: '',
      endDate: '',
      bannerImage: ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      discountValue: parseFloat(formData.discountValue),
      minAmount: formData.minAmount ? parseFloat(formData.minAmount) : 0,
      maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate)
    };

    if (editingOffer) {
      updateMutation.mutate({ id: editingOffer._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (offer) => {
    setEditingOffer(offer);
    setFormData({
      title: offer.title,
      description: offer.description,
      discountType: offer.discountType,
      discountValue: offer.discountValue.toString(),
      applicableDays: offer.applicableDays,
      applicableServices: offer.applicableServices?.map(s => s._id) || [],
      isApplicableToAllServices: offer.isApplicableToAllServices,
      minAmount: offer.minAmount?.toString() || '',
      maxDiscount: offer.maxDiscount?.toString() || '',
      startDate: format(new Date(offer.startDate), 'yyyy-MM-dd'),
      endDate: format(new Date(offer.endDate), 'yyyy-MM-dd'),
      bannerImage: offer.bannerImage || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredOffers = offers.filter(offer => {
    const matchesSearch = !searchTerm || 
      offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || 
      (statusFilter === 'true' ? offer.isActive : !offer.isActive);
    return matchesSearch && matchesStatus;
  });

  const OfferModal = () => (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setShowAddModal(false)} />
        
        <div className="relative bg-white rounded-lg max-w-3xl w-full p-6 max-h-screen overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingOffer ? 'Edit Offer' : 'Add New Offer'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Offer Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input"
                  placeholder="e.g., Weekend Special"
                />
              </div>
              
              <div>
                <label className="label">Discount Type</label>
                <select
                  value={formData.discountType}
                  onChange={(e) => setFormData({...formData, discountType: e.target.value})}
                  className="input"
                >
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="input resize-none"
                placeholder="Describe the offer..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label">
                  {formData.discountType === 'percentage' ? 'Discount (%)' : 'Discount ($)'}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.discountValue}
                  onChange={(e) => setFormData({...formData, discountValue: e.target.value})}
                  className="input"
                  placeholder={formData.discountType === 'percentage' ? '10' : '10.00'}
                />
              </div>
              
              <div>
                <label className="label">Minimum Amount ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.minAmount}
                  onChange={(e) => setFormData({...formData, minAmount: e.target.value})}
                  className="input"
                  placeholder="0.00"
                />
              </div>
              
              {formData.discountType === 'percentage' && (
                <div>
                  <label className="label">Maximum Discount ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({...formData, maxDiscount: e.target.value})}
                    className="input"
                    placeholder="Optional"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="label">Applicable Days</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <label key={day} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.applicableDays.includes(day)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({...formData, applicableDays: [...formData.applicableDays, day]});
                        } else {
                          setFormData({...formData, applicableDays: formData.applicableDays.filter(d => d !== day)});
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{day}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Applicable Services</label>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    checked={formData.isApplicableToAllServices}
                    onChange={() => setFormData({...formData, isApplicableToAllServices: true, applicableServices: []})}
                  />
                  <span>All Services</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    checked={!formData.isApplicableToAllServices}
                    onChange={() => setFormData({...formData, isApplicableToAllServices: false})}
                  />
                  <span>Specific Services</span>
                </label>
              </div>
              
              {!formData.isApplicableToAllServices && (
                <div className="mt-2 max-h-32 overflow-y-auto border rounded-lg p-2">
                  {services.map((service) => (
                    <label key={service._id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.applicableServices.includes(service._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({...formData, applicableServices: [...formData.applicableServices, service._id]});
                          } else {
                            setFormData({...formData, applicableServices: formData.applicableServices.filter(id => id !== service._id)});
                          }
                        }}
                      />
                      <span className="text-sm">{service.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Start Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="input"
                />
              </div>
              
              <div>
                <label className="label">End Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Banner Image URL (Optional)</label>
              <input
                type="url"
                value={formData.bannerImage}
                onChange={(e) => setFormData({...formData, bannerImage: e.target.value})}
                className="input"
                placeholder="https://example.com/banner.jpg"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingOffer(null);
                  resetForm();
                }}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isLoading || updateMutation.isLoading}
                className="btn btn-primary"
              >
                {createMutation.isLoading || updateMutation.isLoading ? 'Saving...' : 
                 editingOffer ? 'Update Offer' : 'Create Offer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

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
          <h1 className="text-3xl font-bold text-gray-900">Manage Offers</h1>
          <p className="text-gray-600 mt-2">Create and manage discount offers and promotions</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Offer</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search offers..."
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
              <option value="">All Offers</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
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

      {/* Offers List */}
      <div className="bg-white rounded-lg shadow-sm border">
        {filteredOffers.length === 0 ? (
          <div className="text-center py-12">
            <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No offers found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter 
                ? 'Try adjusting your search or filters' 
                : 'Get started by creating your first offer'
              }
            </p>
            {!searchTerm && !statusFilter && (
              <button
                onClick={() => setShowAddModal(true)}
                className="btn btn-primary"
              >
                Create Your First Offer
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Offer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applicable Days
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valid Period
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
                {filteredOffers.map((offer) => (
                  <tr key={offer._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {offer.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {offer.description.slice(0, 50)}...
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        {offer.discountType === 'percentage' ? (
                          <Percent className="h-4 w-4 mr-1" />
                        ) : (
                          <DollarSign className="h-4 w-4 mr-1" />
                        )}
                        {offer.discountValue}
                        {offer.discountType === 'percentage' ? '%' : ''}
                      </div>
                      {offer.minAmount > 0 && (
                        <div className="text-xs text-gray-500">Min: ${offer.minAmount}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {offer.applicableDays.slice(0, 3).map((day) => (
                          <span
                            key={day}
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                          >
                            {day.slice(0, 3)}
                          </span>
                        ))}
                        {offer.applicableDays.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            +{offer.applicableDays.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {format(new Date(offer.startDate), 'MMM d')}
                        {' - '}
                        {format(new Date(offer.endDate), 'MMM d')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        offer.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {offer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(offer)}
                          className="text-primary hover:text-primary-800"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(offer._id)}
                          className="text-red-600 hover:text-red-800"
                          disabled={deleteMutation.isLoading}
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Add/Edit Modal */}
      {showAddModal && <OfferModal />}
    </div>
  );
};

export default ManageOffers;
