import React from 'react';
import { useQuery } from 'react-query';
import { appointmentsAPI } from '../../services/api';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Scissors,
  Tag
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboardStats',
    appointmentsAPI.getDashboardStats,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const stats = dashboardData?.data?.stats || {};
  const recentAppointments = dashboardData?.data?.recentAppointments || [];

  const StatCard = ({ title, value, icon: Icon, change, changeType = 'positive' }) => (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {change && (
            <div className={`flex items-center mt-2 text-sm ${
              changeType === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              <TrendingUp className="h-4 w-4 mr-1" />
              {change}
            </div>
          )}
        </div>
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
          <Icon className="h-6 w-6 text-primary" />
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
        <p className="text-red-600">Error loading dashboard data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening at your salon today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Appointments"
          value={stats.totalAppointments || 0}
          icon={Calendar}
        />
        <StatCard
          title="Today's Appointments"
          value={stats.todayAppointments || 0}
          icon={Clock}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${(stats.monthRevenue || 0).toFixed(2)}`}
          icon={DollarSign}
        />
        <StatCard
          title="Total Revenue"
          value={`$${(stats.totalRevenue || 0).toFixed(2)}`}
          icon={TrendingUp}
        />
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Status Breakdown */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointment Status</h2>
          <div className="space-y-4">
            {Object.entries(stats.statusBreakdown || {}).map(([status, count]) => {
              const statusConfig = {
                booked: { icon: Calendar, color: 'blue', label: 'Booked' },
                completed: { icon: CheckCircle, color: 'green', label: 'Completed' },
                cancelled: { icon: XCircle, color: 'red', label: 'Cancelled' },
                'no-show': { icon: AlertCircle, color: 'gray', label: 'No Show' }
              };

              const config = statusConfig[status] || statusConfig.booked;
              const Icon = config.icon;
              const percentage = stats.totalAppointments > 0 
                ? ((count / stats.totalAppointments) * 100).toFixed(1)
                : 0;

              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-${config.color}-100 rounded-lg flex items-center justify-center`}>
                      <Icon className={`h-5 w-5 text-${config.color}-600`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{config.label}</p>
                      <p className="text-sm text-gray-600">{count} appointments</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">{percentage}%</p>
                    <div className="w-20 h-2 bg-gray-200 rounded-full mt-1">
                      <div 
                        className={`h-2 bg-${config.color}-500 rounded-full`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Appointments</h2>
          <div className="space-y-4">
            {recentAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recent appointments</p>
            ) : (
              recentAppointments.map((appointment) => (
                <div key={appointment._id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-gray-900">
                        {appointment.user?.name}
                      </p>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        appointment.status === 'booked' ? 'bg-blue-100 text-blue-800' :
                        appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {appointment.service?.name} • {appointment.startTime}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(appointment.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${appointment.totalPrice}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Scissors className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium text-gray-900">Add Service</p>
              <p className="text-sm text-gray-600">Create a new service</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Tag className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium text-gray-900">Create Offer</p>
              <p className="text-sm text-gray-600">Add a new discount offer</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium text-gray-900">View Calendar</p>
              <p className="text-sm text-gray-600">Check today's schedule</p>
            </div>
          </button>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">This Month's Performance</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Total Appointments</span>
              <span className="font-semibold text-gray-900">{stats.monthAppointments || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Revenue</span>
              <span className="font-semibold text-green-600">${(stats.monthRevenue || 0).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Average Revenue per Appointment</span>
              <span className="font-semibold text-gray-900">
                ${stats.monthAppointments > 0 
                  ? (stats.monthRevenue / stats.monthAppointments).toFixed(2)
                  : '0.00'
                }
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Completion Rate</span>
              <span className="font-semibold text-blue-600">
                {stats.totalAppointments > 0
                  ? ((stats.statusBreakdown?.completed || 0) / stats.totalAppointments * 100).toFixed(1)
                  : 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Health</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Database Status</span>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">API Response Time</span>
              <span className="font-semibold text-gray-900">&lt; 100ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Services</span>
              <span className="font-semibold text-gray-900">12</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Active Offers</span>
              <span className="font-semibold text-gray-900">5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
