import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  RefreshCw, 
  Clock, 
  Eye, 
  CheckCircle, 
  XCircle, 
  MessageSquare,
  Package,
  User,
  MapPin,
  Calendar,
  Image as ImageIcon,
  FileText,
  X
} from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const RetailerReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseForm, setResponseForm] = useState({ response: '', action: '' });

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchReports();
  }, [page]);

  const fetchReports = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await retailerService.getReports({ page, limit: 10 });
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

  const handleRespond = async (reportId, action) => {
    if (!responseForm.response) {
      toast.error('Please provide a response');
      return;
    }

    try {
      const response = await retailerService.respondToReport(
        reportId,
        responseForm.response,
        action
      );

      if (response.success) {
        toast.success('Response submitted successfully');
        setRespondingTo(null);
        setResponseForm({ response: '', action: '' });
        fetchReports();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to submit response');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { color: 'bg-warning-50 text-warning-700 border-warning-200', label: 'Pending', icon: Clock },
      under_review: { color: 'bg-info-50 text-info-700 border-info-200', label: 'Under Review', icon: Eye },
      accepted: { color: 'bg-success-50 text-success-700 border-success-200', label: 'Accepted', icon: CheckCircle },
      rejected: { color: 'bg-danger-50 text-danger-700 border-danger-200', label: 'Rejected', icon: XCircle },
      resolved: { color: 'bg-success-50 text-success-700 border-success-200', label: 'Resolved', icon: CheckCircle }
    };
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
        <Icon className="h-3.5 w-3.5 mr-1" />
        {badge.label}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-warning-100 text-warning-700',
      high: 'bg-danger-100 text-danger-700',
      critical: 'bg-danger-200 text-danger-900'
    };
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${badges[priority] || badges.medium}`}>
        {priority?.toUpperCase()}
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

  // Stats calculation
  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    underReview: reports.filter(r => r.status === 'under_review').length,
    resolved: reports.filter(r => r.status === 'resolved').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Fake Product Reports</h2>
          <p className="text-sm text-gray-600 mt-1">Review and respond to counterfeit reports</p>
        </div>
        <button
          onClick={fetchReports}
          disabled={loading}
          className="btn btn-secondary flex items-center justify-center lg:justify-start"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <ErrorMessage message={error} />

      {reports.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports</h3>
          <p className="text-gray-600">No fake product reports for your products</p>
        </div>
      ) : (
        <>
          {/* Stats Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-primary-500">
              <p className="text-sm font-medium text-gray-600">Total Reports</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-warning-500">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-warning-600 mt-1">{stats.pending}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-info-500">
              <p className="text-sm font-medium text-gray-600">Under Review</p>
              <p className="text-3xl font-bold text-info-600 mt-1">{stats.underReview}</p>
            </div>
            <div className="bg-white rounded-lg shadow-soft p-5 border-l-4 border-success-500">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-3xl font-bold text-success-600 mt-1">{stats.resolved}</p>
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-white rounded-lg shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Report Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reports.map((report) => (
                    <tr key={report._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="font-semibold text-gray-900">{report.title}</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                          <div className="flex items-center text-xs text-gray-500 mt-2">
                            <User className="h-3.5 w-3.5 mr-1" />
                            {report.reportedBy?.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Package className="h-4 w-4 mr-2 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{report.product?.name}</p>
                            <p className="text-xs text-gray-500">{report.product?.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getPriorityBadge(report.priority)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(report.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedReport(report)}
                          className="text-primary-600 hover:text-primary-900 font-medium flex items-center"
                        >
                          View Details
                          <Eye className="h-4 w-4 ml-1" />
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

      {/* Report Details Modal */}
      {selectedReport && (
        <ReportDetailsModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onRespond={(action) => {
            setRespondingTo(selectedReport._id);
            handleRespond(selectedReport._id, action);
          }}
          responseForm={responseForm}
          setResponseForm={setResponseForm}
          respondingTo={respondingTo}
          apiBaseUrl={API_BASE_URL}
        />
      )}
    </div>
  );
};

// Report Details Modal Component
const ReportDetailsModal = ({ report, onClose, onRespond, responseForm, setResponseForm, respondingTo, apiBaseUrl }) => {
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
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-gray-900">Report Details</h3>
                {report.status && (
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    report.status === 'resolved' ? 'bg-success-50 text-success-700 border border-success-200' :
                    report.status === 'under_review' ? 'bg-info-50 text-info-700 border border-info-200' :
                    report.status === 'pending' ? 'bg-warning-50 text-warning-700 border border-warning-200' :
                    'bg-gray-50 text-gray-700 border border-gray-200'
                  }`}>
                    {report.status.replace('_', ' ').toUpperCase()}
                  </span>
                )}
              </div>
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
            <div className="space-y-6">
              {/* Report Info */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{report.title}</h4>
                <p className="text-gray-700">{report.description}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Product Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Package className="h-4 w-4 mr-2" />
                      Product Information
                    </h5>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-500">Product Name</p>
                        <p className="text-sm font-medium text-gray-900">{report.product?.name}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Brand</p>
                          <p className="text-sm font-medium text-gray-900">{report.product?.brand}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Model</p>
                          <p className="text-sm font-medium text-gray-900">{report.product?.model}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Category</p>
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 rounded">
                          {report.product?.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Reporter Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      Reporter Information
                    </h5>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-500">Name</p>
                        <p className="text-sm font-medium text-gray-900">{report.reportedBy?.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm font-medium text-gray-900">{report.reportedBy?.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Report Details */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      Report Details
                    </h5>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-500">Priority</p>
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                          report.priority === 'high' || report.priority === 'critical' 
                            ? 'bg-danger-100 text-danger-700' 
                            : report.priority === 'medium'
                            ? 'bg-warning-100 text-warning-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {report.priority?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Submitted</p>
                        <p className="text-sm font-medium text-gray-900 flex items-center">
                          <Calendar className="h-3.5 w-3.5 mr-1.5" />
                          {new Date(report.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {report.resolvedAt && (
                        <div>
                          <p className="text-xs text-gray-500">Resolved</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(report.resolvedAt).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Location */}
                  {report.location && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Location
                      </h5>
                      <p className="text-sm text-gray-900">{report.location.address}</p>
                      {report.location.coordinates && (
                        <p className="text-xs text-gray-500 mt-1">
                          {report.location.coordinates[1]?.toFixed(4)}, {report.location.coordinates[0]?.toFixed(4)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Evidence Images */}
                  {report.evidenceImages && report.evidenceImages.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                        <ImageIcon className="h-4 w-4 mr-2" />
                        Evidence Images ({report.evidenceImages.length})
                      </h5>
                      <div className="grid grid-cols-2 gap-3">
                        {report.evidenceImages.map((img, idx) => (
                          <div key={idx} className="relative">
                            <img
                              src={`${apiBaseUrl}/${img.path}`}
                              alt={`Evidence ${idx + 1}`}
                              className="w-full h-32 object-cover rounded-lg border border-gray-200"
                            />
                            <p className="text-xs text-gray-500 mt-1 text-center">Image {idx + 1}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Retailer Response */}
                  {report.retailerResponse ? (
                    <div className={`rounded-lg p-4 border ${
                      report.retailerResponse.action === 'accepted'
                        ? 'bg-success-50 border-success-200'
                        : 'bg-danger-50 border-danger-200'
                    }`}>
                      <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Your Response
                      </h5>
                      <div className={`text-sm ${
                        report.retailerResponse.action === 'accepted' ? 'text-success-900' : 'text-danger-900'
                      }`}>
                        <p className="font-medium mb-1">
                          Action: {report.retailerResponse.action === 'accepted' ? '✅ Accepted' : '❌ Rejected'}
                        </p>
                        <p className="mb-2">{report.retailerResponse.response}</p>
                        <p className="text-xs text-gray-600">
                          Responded: {new Date(report.retailerResponse.respondedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-3">Respond to Report</h5>
                      <textarea
                        value={responseForm.response}
                        onChange={(e) => setResponseForm({ ...responseForm, response: e.target.value })}
                        className="input w-full"
                        rows={4}
                        placeholder="Enter your response..."
                      />
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => onRespond('accepted')}
                          className="btn btn-success flex-1 flex items-center justify-center"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Accept
                        </button>
                        <button
                          onClick={() => onRespond('rejected')}
                          className="btn btn-danger flex-1 flex items-center justify-center"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Resolution Notes */}
                  {report.resolutionNotes && (
                    <div className="bg-success-50 border border-success-200 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-success-900 mb-2">Admin Resolution Notes</h5>
                      <p className="text-sm text-success-800">{report.resolutionNotes}</p>
                    </div>
                  )}
                </div>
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

export default RetailerReports;