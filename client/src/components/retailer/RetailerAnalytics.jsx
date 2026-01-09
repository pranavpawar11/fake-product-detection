import React, { useState, useEffect } from 'react';
import { BarChart3, Package, Activity, AlertCircle, TrendingUp, RefreshCw, Eye } from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const RetailerAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await retailerService.getAnalytics();
      if (response.success) {
        setAnalytics(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!analytics) return <ErrorMessage message={error} />;

  const { overview, topProducts } = analytics;
  const getPercentage = (value, total) => total ? Math.round((value / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-sm text-gray-600 mt-1">Performance overview of your products</p>
        </div>
        <button onClick={fetchAnalytics} disabled={loading} className="btn btn-secondary flex items-center">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <ErrorMessage message={error} />

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Package, label: 'Total Products', value: overview?.totalProducts || 0, color: 'text-primary-600', bg: 'bg-primary-50' },
          { icon: Activity, label: 'Total Scans', value: overview?.totalScans || 0, color: 'text-info-600', bg: 'bg-info-50' },
          { icon: BarChart3, label: 'Genuine Scans', value: overview?.genuineScans || 0, color: 'text-success-600', bg: 'bg-success-50', percent: getPercentage(overview?.genuineScans, overview?.totalScans) },
          { icon: AlertCircle, label: 'Fake Scans', value: overview?.fakeScans || 0, color: 'text-danger-600', bg: 'bg-danger-50', percent: getPercentage(overview?.fakeScans, overview?.totalScans) }
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-lg shadow-soft p-6">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
              {stat.percent !== undefined && (
                <span className={`text-xs font-medium ${stat.color}`}>{stat.percent}%</span>
              )}
            </div>
            <p className="text-sm text-gray-600">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Scan Distribution */}
      <div className="bg-white rounded-lg shadow-soft p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Scan Distribution</h3>
        <div className="space-y-4">
          {[
            { label: 'Genuine', value: overview?.genuineScans || 0, color: 'bg-success-600', textColor: 'text-success-600' },
            { label: 'Suspicious', value: overview?.suspiciousScans || 0, color: 'bg-warning-600', textColor: 'text-warning-600' },
            { label: 'Fake', value: overview?.fakeScans || 0, color: 'bg-danger-600', textColor: 'text-danger-600' }
          ].map((item, i) => {
            const percent = getPercentage(item.value, overview?.totalScans);
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className={`text-sm font-bold ${item.textColor}`}>{item.value} ({percent}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className={`${item.color} h-3 rounded-full transition-all duration-500`} style={{ width: `${percent}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reports & Success Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-soft p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Reports</h3>
            <AlertCircle className="h-6 w-6 text-warning-600" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm text-gray-600">Total Reports</span>
              <span className="text-lg font-bold text-gray-900">{overview?.totalReports || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-warning-50 rounded">
              <span className="text-sm text-warning-700">Pending Reports</span>
              <span className="text-lg font-bold text-warning-600">{overview?.pendingReports || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-soft p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Success Rate</h3>
            <TrendingUp className="h-6 w-6 text-success-600" />
          </div>
          <div className="text-center py-4">
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-32 h-32">
                <circle cx="64" cy="64" r="56" fill="none" stroke="#e5e7eb" strokeWidth="8"/>
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 56 * getPercentage(overview?.genuineScans, overview?.totalScans) / 100} ${2 * Math.PI * 56}`}
                  strokeLinecap="round"
                  transform="rotate(-90 64 64)"
                />
              </svg>
              <div className="absolute">
                <p className="text-4xl font-bold text-success-600">{getPercentage(overview?.genuineScans, overview?.totalScans)}%</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4">of scans are genuine</p>
          </div>
        </div>
      </div>

      {/* Top Products */}
      {topProducts && topProducts.length > 0 && (
        <div className="bg-white rounded-lg shadow-soft p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products by Scans</h3>
          <div className="space-y-4">
            {topProducts.map((product, idx) => (
              <div key={product.id} className="border-b border-gray-200 pb-4 last:border-0">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600 text-sm font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="font-semibold text-gray-900">{product.name}</h4>
                      <p className="text-sm text-gray-600">{product.brand}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Details
                  </button>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Total Scans</span>
                  <span className="text-lg font-bold text-gray-900">{product.totalScans}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-success-50 rounded p-3 text-center">
                    <p className="text-xs text-success-600 mb-1">Genuine</p>
                    <p className="text-xl font-bold text-success-700">{product.genuineScans}</p>
                    <p className="text-xs text-success-600">{getPercentage(product.genuineScans, product.totalScans)}%</p>
                  </div>
                  <div className="bg-warning-50 rounded p-3 text-center">
                    <p className="text-xs text-warning-600 mb-1">Suspicious</p>
                    <p className="text-xl font-bold text-warning-700">{product.suspiciousScans || 0}</p>
                    <p className="text-xs text-warning-600">{getPercentage(product.suspiciousScans, product.totalScans)}%</p>
                  </div>
                  <div className="bg-danger-50 rounded p-3 text-center">
                    <p className="text-xs text-danger-600 mb-1">Fake</p>
                    <p className="text-xl font-bold text-danger-700">{product.fakeScans}</p>
                    <p className="text-xs text-danger-600">{getPercentage(product.fakeScans, product.totalScans)}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
};

const ProductDetailsModal = ({ product, onClose }) => {
  const getPercentage = (value, total) =>
    total ? Math.round((value / total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center px-4">
        <div
          className="bg-white rounded-lg shadow-xl max-w-2xl w-full relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h3 className="text-xl font-bold">{product.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded">
                <p className="text-sm text-gray-600">Brand</p>
                <p className="text-lg font-semibold">{product.brand}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                <p className="text-sm text-gray-600">Total Scans</p>
                <p className="text-lg font-semibold">{product.totalScans}</p>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h4 className="font-semibold mb-3">Scan Breakdown</h4>

              {[
                { label: 'Genuine', value: product.genuineScans, color: 'bg-green-600' },
                { label: 'Suspicious', value: product.suspiciousScans || 0, color: 'bg-yellow-500' },
                { label: 'Fake', value: product.fakeScans, color: 'bg-red-600' }
              ].map((item, i) => {
                const percent = getPercentage(item.value, product.totalScans);
                return (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{item.label}</span>
                      <span className="font-bold">
                        {item.value} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 h-2 rounded-full">
                      <div
                        className={`${item.color} h-2 rounded-full transition-all`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
            <button onClick={onClose} className="btn btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


export default RetailerAnalytics;