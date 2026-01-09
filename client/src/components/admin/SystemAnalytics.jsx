import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Package, Activity, AlertCircle, TrendingUp, RefreshCw } from 'lucide-react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const SystemAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await adminService.getSystemAnalytics();

      if (response.success) {
        setAnalytics(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!analytics) {
    return <ErrorMessage message={error} />;
  }

  const { users, products, scans, reports, brandStats } = analytics;

  const getPercentage = (value, total) => {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900">System Analytics</h2>
          <p className="text-sm text-gray-600 mt-1">Complete system overview and statistics</p>
        </div>
        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="btn btn-secondary flex items-center justify-center lg:justify-start"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <ErrorMessage message={error} />

      {/* User Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Statistics</h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow-soft p-4 lg:p-6">
            <Users className="h-8 w-8 text-primary-600 mb-2" />
            <p className="text-sm text-gray-600">Total Users</p>
            <p className="text-2xl lg:text-3xl font-bold text-gray-900">{users?.totalUsers || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-soft p-4 lg:p-6">
            <Users className="h-8 w-8 text-warning-600 mb-2" />
            <p className="text-sm text-gray-600">Retailers</p>
            <p className="text-2xl lg:text-3xl font-bold text-gray-900">{users?.totalRetailers || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-soft p-4 lg:p-6">
            <Users className="h-8 w-8 text-success-600 mb-2" />
            <p className="text-sm text-gray-600">Approved</p>
            <p className="text-2xl lg:text-3xl font-bold text-success-600">{users?.approvedRetailers || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-soft p-4 lg:p-6">
            <Users className="h-8 w-8 text-warning-600 mb-2" />
            <p className="text-sm text-gray-600">Pending</p>
            <p className="text-2xl lg:text-3xl font-bold text-warning-600">{users?.pendingRetailers || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-soft p-4 lg:p-6">
            <Users className="h-8 w-8 text-danger-600 mb-2" />
            <p className="text-sm text-gray-600">Blocked</p>
            <p className="text-2xl lg:text-3xl font-bold text-danger-600">{users?.blockedUsers || 0}</p>
          </div>
        </div>
      </div>

      {/* Product & Scan Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-soft p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Statistics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-primary-600" />
                <span className="text-gray-600">Total Products</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">{products?.totalProducts || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-success-600" />
                <span className="text-gray-600">Active Products</span>
              </div>
              <span className="text-2xl font-bold text-success-600">{products?.activeProducts || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-soft p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Statistics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="h-8 w-8 text-primary-600" />
                <span className="text-gray-600">Total Scans</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">{scans?.totalScans || 0}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-2 bg-success-50 rounded">
                <p className="text-xs text-success-600">Genuine</p>
                <p className="text-lg font-bold text-success-700">{scans?.genuineScans || 0}</p>
              </div>
              <div className="text-center p-2 bg-warning-50 rounded">
                <p className="text-xs text-warning-600">Suspicious</p>
                <p className="text-lg font-bold text-warning-700">{scans?.suspiciousScans || 0}</p>
              </div>
              <div className="text-center p-2 bg-danger-50 rounded">
                <p className="text-xs text-danger-600">Fake</p>
                <p className="text-lg font-bold text-danger-700">{scans?.fakeScans || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scan Distribution */}
      <div className="bg-white rounded-lg shadow-soft p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Distribution</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Genuine</span>
              <span className="text-sm font-bold text-success-600">
                {scans?.genuineScans || 0} ({getPercentage(scans?.genuineScans, scans?.totalScans)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-success-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(scans?.genuineScans, scans?.totalScans)}%` }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Suspicious</span>
              <span className="text-sm font-bold text-warning-600">
                {scans?.suspiciousScans || 0} ({getPercentage(scans?.suspiciousScans, scans?.totalScans)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-warning-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(scans?.suspiciousScans, scans?.totalScans)}%` }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Fake</span>
              <span className="text-sm font-bold text-danger-600">
                {scans?.fakeScans || 0} ({getPercentage(scans?.fakeScans, scans?.totalScans)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-danger-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${getPercentage(scans?.fakeScans, scans?.totalScans)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-soft p-6">
          <AlertCircle className="h-8 w-8 text-warning-600 mb-2" />
          <p className="text-sm text-gray-600">Total Reports</p>
          <p className="text-3xl font-bold text-gray-900">{reports?.totalReports || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-soft p-6">
          <AlertCircle className="h-8 w-8 text-danger-600 mb-2" />
          <p className="text-sm text-gray-600">Pending Reports</p>
          <p className="text-3xl font-bold text-warning-600">{reports?.pendingReports || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow-soft p-6">
          <AlertCircle className="h-8 w-8 text-success-600 mb-2" />
          <p className="text-sm text-gray-600">Resolved Reports</p>
          <p className="text-3xl font-bold text-success-600">{reports?.resolvedReports || 0}</p>
        </div>
      </div>

      {/* Top Brands */}
      {brandStats && brandStats.length > 0 && (
        <div className="bg-white rounded-lg shadow-soft p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Brands by Activity</h3>
          <div className="space-y-4">
            {brandStats.slice(0, 10).map((brand, idx) => (
              <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-600 text-sm font-bold">
                        {idx + 1}
                      </span>
                      <h4 className="font-semibold text-gray-900">{brand._id}</h4>
                    </div>
                    <p className="text-sm text-gray-600">{brand.totalProducts} products</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{brand.totalScans}</p>
                    <p className="text-xs text-gray-500">scans</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="bg-success-50 rounded p-2 text-center">
                    <p className="text-xs text-success-600">Genuine</p>
                    <p className="text-sm font-bold text-success-700">{brand.genuineScans}</p>
                  </div>
                  <div className="bg-danger-50 rounded p-2 text-center">
                    <p className="text-xs text-danger-600">Fake</p>
                    <p className="text-sm font-bold text-danger-700">{brand.fakeScans}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Distribution */}
      {products?.categoryDistribution && products.categoryDistribution.length > 0 && (
        <div className="bg-white rounded-lg shadow-soft p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Products by Category</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {products.categoryDistribution.map((cat, idx) => (
              <div key={idx} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">{cat._id}</p>
                <p className="text-2xl font-bold text-primary-600">{cat.count}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemAnalytics;