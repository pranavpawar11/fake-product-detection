import React, { useState, useEffect } from 'react';
import { History, CheckCircle, AlertTriangle, XCircle, RefreshCw, Calendar, Award } from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const ScanHistory = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchScanHistory();
  }, [page]);

  const fetchScanHistory = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await userService.getScanHistory({ page, limit: 10 });

      if (response.success) {
        setScans(response.data.scans || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch scan history');
    } finally {
      setLoading(false);
    }
  };

  const getResultBadge = (result) => {
    const badges = {
      Genuine: { color: 'green', icon: CheckCircle },
      Suspicious: { color: 'yellow', icon: AlertTriangle },
      Fake: { color: 'red', icon: XCircle }
    };
    const badge = badges[result] || badges.Genuine;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${
        badge.color === 'green' ? 'bg-green-100 text-green-700' :
        badge.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
        'bg-red-100 text-red-700'
      }`}>
        <Icon className="h-4 w-4 mr-1.5" />
        {result}
      </span>
    );
  };

  if (loading && scans.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
              <History className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Scan History</h2>
              <p className="text-purple-100 text-sm">View all your product scans</p>
            </div>
          </div>
          <button
            onClick={fetchScanHistory}
            disabled={loading}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all font-medium"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <ErrorMessage message={error} />

      {scans.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <History className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Scans Yet</h3>
          <p className="text-gray-600">Start scanning products to see your history here</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {scans.map((scan) => (
              <div key={scan.id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden border border-gray-100">
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row gap-5">
                    {/* Image */}
                    <div className="flex-shrink-0">
                      <div className="relative group">
                        <img
                          src={`${API_BASE_URL}${scan.scannedImage}`}
                          alt="Scanned product"
                          className="w-full lg:w-32 h-40 lg:h-32 object-cover rounded-xl border-2 border-gray-100"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-xl transition-all"></div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-1">
                            {scan.product?.name || 'Product'}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {scan.product?.brand} • {scan.product?.model}
                          </p>
                        </div>
                        {getResultBadge(scan.authenticityResult)}
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-3 rounded-xl">
                          <div className="flex items-center space-x-2 mb-1">
                            <Award className="h-4 w-4 text-blue-600" />
                            <p className="text-xs text-gray-600 font-medium">Match Score</p>
                          </div>
                          <p className="text-xl font-bold text-gray-900">{scan.aiMatchScore}%</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-xl">
                          <p className="text-xs text-gray-600 mb-1 font-medium">Category</p>
                          <p className="text-sm font-semibold text-gray-900">{scan.product?.category}</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-xl">
                          <p className="text-xs text-gray-600 mb-1 font-medium">Scan Type</p>
                          <p className="text-sm font-semibold text-gray-900 capitalize">{scan.scanType}</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-xl">
                          <div className="flex items-center space-x-2 mb-1">
                            <Calendar className="h-3.5 w-3.5 text-gray-500" />
                            <p className="text-xs text-gray-600 font-medium">Date</p>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">
                            {new Date(scan.scannedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {scan.serialVerification && (
                        <div className={`mt-4 px-4 py-2.5 rounded-xl text-sm font-medium ${
                          scan.serialVerification.isValid 
                            ? 'bg-green-50 text-green-800 border border-green-200' 
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}>
                          {scan.serialVerification.isValid ? '✅' : '❌'} Serial: {scan.serialVerification.code}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-2xl shadow-lg p-4">
              <div className="flex items-center justify-center space-x-3">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                <span className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl">
                  {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ScanHistory;