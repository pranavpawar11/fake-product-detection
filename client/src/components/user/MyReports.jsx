import React, { useState, useEffect } from 'react';
import { FileText, RefreshCw, Eye, Clock, CheckCircle, XCircle, Image, Calendar, AlertCircle } from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReports();
  }, [page]);

  const fetchReports = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await userService.getMyReports({ page, limit: 10 });

      if (response.success) {
        setReports(response.data.reports || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { color: 'yellow', label: 'Pending', icon: Clock },
      under_review: { color: 'blue', label: 'Under Review', icon: Eye },
      accepted: { color: 'green', label: 'Accepted', icon: CheckCircle },
      rejected: { color: 'red', label: 'Rejected', icon: XCircle },
      resolved: { color: 'green', label: 'Resolved', icon: CheckCircle }
    };
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${
        badge.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
        badge.color === 'blue' ? 'bg-blue-100 text-blue-700' :
        badge.color === 'green' ? 'bg-green-100 text-green-700' :
        'bg-red-100 text-red-700'
      }`}>
        <Icon className="h-4 w-4 mr-1.5" />
        {badge.label}
      </span>
    );
  };

  if (loading && reports.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">My Reports</h2>
              <p className="text-orange-100 text-sm">Track your fake product reports</p>
            </div>
          </div>
          <button
            onClick={fetchReports}
            disabled={loading}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all font-medium"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <ErrorMessage message={error} />

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Reports Yet</h3>
          <p className="text-gray-600">Your fake product reports will appear here</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report._id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden border border-gray-100">
                <div className="p-5 sm:p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{report.title}</h3>
                      <p className="text-sm text-gray-600">{report.product?.name || 'Product'}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      {getStatusBadge(report.status)}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <p className="text-sm text-gray-700">{report.description}</p>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-3 rounded-xl">
                      <p className="text-xs text-gray-600 mb-1 font-medium">Product</p>
                      <p className="text-sm font-bold text-gray-900">{report.product?.brand}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-xs text-gray-600 mb-1 font-medium">Priority</p>
                      <p className="text-sm font-bold text-gray-900 capitalize">{report.priority}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <div className="flex items-center space-x-1 mb-1">
                        <Image className="h-3.5 w-3.5 text-gray-500" />
                        <p className="text-xs text-gray-600 font-medium">Evidence</p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">
                        {report.evidenceImages?.length || 0} images
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <div className="flex items-center space-x-1 mb-1">
                        <Calendar className="h-3.5 w-3.5 text-gray-500" />
                        <p className="text-xs text-gray-600 font-medium">Submitted</p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Retailer Response */}
                  {report.retailerResponse && (
                    <div className={`rounded-xl p-4 border-2 ${
                      report.retailerResponse.action === 'accepted'
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        {report.retailerResponse.action === 'accepted' ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600" />
                        )}
                        <p className="text-sm font-bold">
                          Retailer Response ({report.retailerResponse.action})
                        </p>
                      </div>
                      <p className="text-sm mb-2">
                        {report.retailerResponse.response}
                      </p>
                      <p className="text-xs text-gray-600">
                        {new Date(report.retailerResponse.respondedAt).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {/* Resolution */}
                  {report.status === 'resolved' && report.resolutionNotes && (
                    <div className="mt-4 rounded-xl p-4 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                        <p className="text-sm font-bold text-blue-900">Resolution</p>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{report.resolutionNotes}</p>
                      <p className="text-xs text-gray-600">
                        Resolved: {new Date(report.resolvedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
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
                <span className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold rounded-xl">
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

export default MyReports;