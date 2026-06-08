import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { servicesAPI } from '../../services/api';
import { 
  Search, 
  Filter, 
  DollarSign, 
  Clock, 
  Star,
  Grid,
  List,
  X,
  ChevronDown
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';

const Services = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  const { data: categoriesData } = useQuery(
    'categories',
    servicesAPI.getCategories,
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  const { data: servicesData, isLoading, error } = useQuery(
    ['services', { 
      search: searchTerm,
      category: selectedCategory,
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
      sortBy,
      sortOrder
    }],
    () => servicesAPI.getServices({
      search: searchTerm,
      category: selectedCategory,
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
      sortBy,
      sortOrder
    }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const categories = categoriesData?.data?.categories || [];
  const services = servicesData?.data?.services || [];
  const pagination = servicesData?.data?.pagination || {};

  const clearFilters = () => {
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setSearchTerm('');
  };

  const ServiceCard = ({ service }) => (
    <div className="card hover:shadow-lg transition-all duration-300 group">
      {service.demoUrl ? (
        <div className="aspect-video bg-gray-200 rounded-t-lg overflow-hidden">
          {service.demoType === 'image' ? (
            <img
              src={service.demoUrl}
              alt={service.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-300">
              <span className="text-gray-500">Video Preview</span>
            </div>
          )}
        </div>
      ) : (
        <div className="aspect-video bg-gray-200 rounded-t-lg flex items-center justify-center">
          <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-gray-500 text-2xl">✂️</span>
          </div>
        </div>
      )}
      
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary transition-colors">
            {service.name}
          </h3>
          <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full capitalize">
            {service.category}
          </span>
        </div>
        
        <p className="text-gray-600 text-sm line-clamp-2">{service.description}</p>
        
        <div className="flex items-center justify-between pt-2 border-t">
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
        
        <div className="flex space-x-2">
          <Link
            to={`/services/${service._id}`}
            className="btn btn-outline flex-1"
          >
            View Details
          </Link>
          <Link
            to={`/booking/${service._id}`}
            className="btn btn-primary flex-1"
          >
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );

  const ServiceListItem = ({ service }) => (
    <div className="card hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col md:flex-row gap-6 p-6">
        <div className="md:w-48 h-32 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
          {service.demoUrl ? (
            service.demoType === 'image' ? (
              <img
                src={service.demoUrl}
                alt={service.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-300">
                <span className="text-gray-500">Video</span>
              </div>
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-500 text-2xl">✂️</span>
            </div>
          )}
        </div>
        
        <div className="flex-1 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{service.name}</h3>
              <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs rounded-full capitalize mt-1">
                {service.category}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">${service.price}</div>
              <div className="text-sm text-gray-600 flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {service.duration}min
              </div>
            </div>
          </div>
          
          <p className="text-gray-600">{service.description}</p>
          
          <div className="flex space-x-3">
            <Link
              to={`/services/${service._id}`}
              className="btn btn-outline"
            >
              View Details
            </Link>
            <Link
              to={`/booking/${service._id}`}
              className="btn btn-primary"
            >
              Book Now
            </Link>
          </div>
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

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading services. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Our Services</h1>
        <p className="text-lg text-gray-600">Discover our wide range of professional salon services</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4 mb-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Sort by:</label>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split('-');
                setSortBy(sort);
                setSortOrder(order);
              }}
              className="input"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
              <option value="name-desc">Name: Z-A</option>
            </select>
          </div>

          {/* View Mode */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <List className="h-5 w-5" />
            </button>
          </div>

          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden btn btn-outline flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
        </div>

        {/* Filters */}
        <div className={`${showFilters ? 'block' : 'hidden'} lg:block space-y-4 pt-4 border-t`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="label">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input w-full"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.category} value={cat.category}>
                    {cat.category.charAt(0).toUpperCase() + cat.category.slice(1)} ({cat.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="label">Price Range</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="input"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="input"
                />
              </div>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="btn btn-outline w-full flex items-center justify-center space-x-2"
              >
                <X className="h-4 w-4" />
                <span>Clear Filters</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600">
          Showing {services.length} of {pagination.total || 0} services
        </p>
      </div>

      {/* Services Grid/List */}
      {services.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="btn btn-primary">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
          {services.map((service) => (
            viewMode === 'grid' ? (
              <ServiceCard key={service._id} service={service} />
            ) : (
              <ServiceListItem key={service._id} service={service} />
            )
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center mt-12">
          <div className="flex space-x-2">
            {/* Previous */}
            <button
              disabled={pagination.page <= 1}
              className="btn btn-outline disabled:opacity-50"
              onClick={() => {
                // Handle pagination - would need to implement page state
              }}
            >
              Previous
            </button>
            
            {/* Page Numbers */}
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`btn ${page === pagination.page ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => {
                  // Handle pagination
                }}
              >
                {page}
              </button>
            ))}
            
            {/* Next */}
            <button
              disabled={pagination.page >= pagination.pages}
              className="btn btn-outline disabled:opacity-50"
              onClick={() => {
                // Handle pagination
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;
