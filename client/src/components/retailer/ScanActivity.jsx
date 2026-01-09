import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  User, 
  Package,
  MapPin,
  Calendar,
  Monitor,
  X,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const ScanActivity = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedScan, setSelectedScan] = useState(null);

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchScanActivity();
  }, [page]);

  const fetchScanActivity = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await retailerService.getScanActivity({ page, limit: 10 });
      if (response.success) {
        setScans(response.data.scans || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch scan activity');
    } finally {
      setLoading(false);
    }
  };

  const getResultBadge = (result) => {
    const badges = {
      Genuine: { color: 'success', icon: CheckCircle, bg: 'bg-success-50', text: 'text-success-700', border: 'border-success-200' },
      Suspicious: { color: 'warning', icon: AlertTriangle, bg: 'bg-warning-50', text: 'text-warning-700', border: 'border-warning-200' },
      Fake: { color: 'danger', icon: XCircle, bg: 'bg-danger-50', text: 'text-danger-700', border: 'border-danger-200' }
    };
    const badge = badges[result] || badges.Genuine;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text} border ${badge.border}`}>
        <Icon className="h-3.5 w-3.5 mr-1" />
        {result}
      </span>
    );
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-success-600';
    if (score >= 70) return 'text-warning-600';
    return 'text-danger-600';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && scans.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Stats calculation
  const stats = {
    total: scans.length,
    genuine: scans.filter(s => s.authenticityResult === 'Genuine').length,
    suspicious: scans.filter(s => s.authenticityResult === 'Suspicious').length,
    fake: scans.filter(s => s.authenticityResult === 'Fake').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Scan Activity</h2>
          <p className="text-sm text-gray-600 mt-1">Monitor authentication scans on your products</p>
        </div>
        <button
          onClick={fetchScanActivity}
          disabled={loading}
          className="btn btn-secondary flex items-center justify-center lg:justify-start"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <ErrorMessage message={error} />

      {scans.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Scan Activity</h3>
          <p className="text-gray-600">Users haven't scanned your products yet</p>
        </div>
      ) : (
        <>
          {/* Stats Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-primary-500">
              <p className="text-sm font-medium text-gray-600">Total Scans</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-success-500">
              <p className="text-sm font-medium text-gray-600">Genuine</p>
              <p className="text-3xl font-bold text-success-600 mt-1">{stats.genuine}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-warning-500">
              <p className="text-sm font-medium text-gray-600">Suspicious</p>
              <p className="text-3xl font-bold text-warning-600 mt-1">{stats.suspicious}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-danger-500">
              <p className="text-sm font-medium text-gray-600">Fake</p>
              <p className="text-3xl font-bold text-danger-600 mt-1">{stats.fake}</p>
            </div>
          </div>

          {/* Scan List */}
          <div className="bg-white rounded-lg shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Result
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {scans.map((scan) => (
                    <tr key={scan._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-12 w-12 flex-shrink-0">
                            <img
                              src={`${API_BASE_URL}/${scan.scannedImage?.path}`}
                              alt="Scan"
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {scan.product?.name || 'Unknown Product'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {scan.product?.brand} - {scan.product?.model}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{scan.user?.name || 'Anonymous'}</div>
                        <div className="text-sm text-gray-500">{scan.user?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-2xl font-bold ${getScoreColor(scan.aiMatchScore)}`}>
                          {scan.aiMatchScore}%
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getResultBadge(scan.authenticityResult)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(scan.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedScan(scan)}
                          className="text-primary-600 hover:text-primary-900 font-medium flex items-center"
                        >
                          View Details
                          <ExternalLink className="h-4 w-4 ml-1" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6 rounded-lg shadow-soft">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn btn-secondary"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn btn-secondary"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Page <span className="font-medium">{page}</span> of{' '}
                    <span className="font-medium">{totalPages}</span>
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detailed Scan Modal */}
      {selectedScan && (
        <ScanDetailsModal 
          scan={selectedScan} 
          onClose={() => setSelectedScan(null)}
          apiBaseUrl={API_BASE_URL}
        />
      )}
    </div>
  );
};

// Scan Details Modal Component
const ScanDetailsModal = ({ scan, onClose, apiBaseUrl }) => {
  const getResultDetails = (result) => {
    const details = {
      Genuine: { 
        color: 'success', 
        icon: CheckCircle, 
        title: 'Authentic Product',
        description: 'This product has been verified as genuine based on AI analysis.'
      },
      Suspicious: { 
        color: 'warning', 
        icon: AlertTriangle, 
        title: 'Suspicious Product',
        description: 'This product shows some inconsistencies. Further verification recommended.'
      },
      Fake: { 
        color: 'danger', 
        icon: XCircle, 
        title: 'Counterfeit Detected',
        description: 'This product has been identified as potentially counterfeit.'
      }
    };
    return details[result] || details.Genuine;
  };

  const resultDetails = getResultDetails(scan.authenticityResult);
  const Icon = resultDetails.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" onClick={onClose}>
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"></div>

        {/* Modal panel */}
        <div 
          className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Scan Details</h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            {/* Result Banner */}
            <div className={`bg-${resultDetails.color}-50 border border-${resultDetails.color}-200 rounded-lg p-4 mb-6`}>
              <div className="flex items-start">
                <Icon className={`h-6 w-6 text-${resultDetails.color}-600 mt-0.5`} />
                <div className="ml-3">
                  <h4 className={`text-lg font-semibold text-${resultDetails.color}-900`}>
                    {resultDetails.title}
                  </h4>
                  <p className={`text-sm text-${resultDetails.color}-700 mt-1`}>
                    {resultDetails.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Scanned Image */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Scanned Image</h4>
                  <img
                    src={`${apiBaseUrl}/${scan.scannedImage?.path}`}
                    alt="Scanned Product"
                    className="w-full h-64 object-cover rounded-lg border border-gray-200"
                  />
                </div>

                {/* AI Match Score */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">AI Match Score</h4>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-bold text-gray-900">{scan.aiMatchScore}%</span>
                    <span className="text-sm text-gray-500 mb-2">confidence</span>
                  </div>
                  <div className="mt-3 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full ${
                        scan.aiMatchScore >= 85 ? 'bg-success-500' : 
                        scan.aiMatchScore >= 70 ? 'bg-warning-500' : 
                        'bg-danger-500'
                      }`}
                      style={{ width: `${scan.aiMatchScore}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Product Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Package className="h-4 w-4 mr-2" />
                    Product Information
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Product Name</p>
                      <p className="text-sm font-medium text-gray-900">{scan.product?.name}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Brand</p>
                        <p className="text-sm font-medium text-gray-900">{scan.product?.brand}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Model</p>
                        <p className="text-sm font-medium text-gray-900">{scan.product?.model}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Category</p>
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 rounded">
                        {scan.product?.category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* User Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    User Information
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Name</p>
                      <p className="text-sm font-medium text-gray-900">{scan.user?.name || 'Anonymous'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="text-sm font-medium text-gray-900">{scan.user?.email || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Scan Details */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Activity className="h-4 w-4 mr-2" />
                    Scan Details
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Scan Type</p>
                      <p className="text-sm font-medium text-gray-900 capitalize">{scan.scanType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date & Time</p>
                      <p className="text-sm font-medium text-gray-900 flex items-center">
                        <Calendar className="h-3.5 w-3.5 mr-1.5" />
                        {new Date(scan.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Location */}
                {scan.location && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      Location
                    </h4>
                    <p className="text-sm text-gray-900">{scan.location.address}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {scan.location.coordinates[1].toFixed(4)}, {scan.location.coordinates[0].toFixed(4)}
                    </p>
                  </div>
                )}

                {/* Device Info */}
                {scan.deviceInfo && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Monitor className="h-4 w-4 mr-2" />
                      Device Information
                    </h4>
                    <p className="text-xs text-gray-600 break-all">{scan.deviceInfo.userAgent}</p>
                    <p className="text-xs text-gray-500 mt-2">IP: {scan.deviceInfo.ip}</p>
                  </div>
                )}

                {/* Serial Verification */}
                {scan.serialVerification && (
                  <div className={`rounded-lg p-4 ${
                    scan.serialVerification.isValid 
                      ? 'bg-success-50 border border-success-200' 
                      : 'bg-danger-50 border border-danger-200'
                  }`}>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Serial Number Verification</h4>
                    <p className={`text-sm font-medium ${
                      scan.serialVerification.isValid ? 'text-success-800' : 'text-danger-800'
                    }`}>
                      {scan.serialVerification.isValid ? '✅ Valid' : '❌ Invalid'} 
                      <span className="ml-2 font-mono">{scan.serialVerification.code}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
            <button
              onClick={onClose}
              className="btn btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanActivity;