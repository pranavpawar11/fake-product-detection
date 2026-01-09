import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCw, CheckCircle, XCircle, Clock, Eye, Package, User } from 'lucide-react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const ReportManagement = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [selectedReport, setSelectedReport] = useState(null);

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchReports();
  }, [page, filters]);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      const response = await adminService.getAllReports(params);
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

  const handleUpdate = async (reportId, data) => {
    try {
      const response = await adminService.updateReportStatus(reportId, data);
      if (response.success) {
        toast.success('Report updated');
        fetchReports();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleResolve = async (reportId, notes) => {
    if (!notes) {
      toast.error('Resolution notes required');
      return;
    }
    try {
      await adminService.resolveReport(reportId, notes);
      toast.success('Report resolved');
      fetchReports();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-warning-50 text-warning-700 border-warning-200',
      under_review: 'bg-info-50 text-info-700 border-info-200',
      resolved: 'bg-success-50 text-success-700 border-success-200'
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${colors[status] || colors.pending}`}>
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-warning-100 text-warning-700',
      high: 'bg-danger-100 text-danger-700',
      critical: 'bg-danger-200 text-danger-900'
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[priority] || colors.medium}`}>
        {priority?.toUpperCase()}
      </span>
    );
  };

  if (loading && reports.length === 0) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    underReview: reports.filter(r => r.status === 'under_review').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    critical: reports.filter(r => r.priority === 'critical').length
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Report Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage all fake product reports</p>
        </div>
        <button onClick={fetchReports} disabled={loading} className="btn btn-secondary flex items-center">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-soft p-4">
        <div className="grid grid-cols-2 gap-4">
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="input">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })} className="input">
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'border-primary-500', textColor: 'text-gray-900' },
          { label: 'Pending', value: stats.pending, color: 'border-warning-500', textColor: 'text-warning-600' },
          { label: 'Under Review', value: stats.underReview, color: 'border-info-500', textColor: 'text-info-600' },
          { label: 'Resolved', value: stats.resolved, color: 'border-success-500', textColor: 'text-success-600' },
          { label: 'Critical', value: stats.critical, color: 'border-danger-500', textColor: 'text-danger-600' }
        ].map((stat, i) => (
          <div key={i} className={`bg-white rounded-lg shadow-soft p-5 border-l-4 ${stat.color}`}>
            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.textColor}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Found</h3>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-soft overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{report.title}</p>
                      <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                      <div className="flex items-center text-xs text-gray-500 mt-2">
                        <User className="h-3.5 w-3.5 mr-1" />
                        {report.reportedBy?.name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <Package className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{report.product?.name}</p>
                          <p className="text-xs text-gray-500">{report.product?.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getPriorityBadge(report.priority)}</td>
                    <td className="px-6 py-4">{getStatusBadge(report.status)}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => setSelectedReport(report)} className="text-primary-600 hover:text-primary-900 font-medium flex items-center">
                        Manage <Eye className="h-4 w-4 ml-1" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex justify-between items-center px-6 py-3 bg-white rounded-lg shadow-soft">
              <p className="text-sm text-gray-700">Page {page} of {totalPages}</p>
              <div className="flex space-x-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-secondary">Previous</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn btn-secondary">Next</button>
              </div>
            </div>
          )}
        </>
      )}

      {selectedReport && (
        <ReportModal report={selectedReport} onClose={() => setSelectedReport(null)} onUpdate={handleUpdate} onResolve={handleResolve} apiUrl={API_BASE_URL} />
      )}
    </div>
  );
};

const ReportModal = ({ report, onClose, onUpdate, onResolve, apiUrl }) => {
  const [form, setForm] = useState({ status: '', priority: '', notes: '' });
  const [resNotes, setResNotes] = useState('');

  // Optional but recommended
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => (document.body.style.overflow = 'auto');
  }, []);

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
          className="bg-white rounded-lg shadow-xl max-w-4xl w-full relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h3 className="text-xl font-bold">{report.title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-6">
              {/* Left */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium mb-2">Product</h5>
                  <p className="text-sm font-semibold">{report.product?.name}</p>
                  <p className="text-sm text-gray-600">
                    {report.product?.brand} – {report.product?.model}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium mb-2">Reporter</h5>
                  <p className="text-sm">{report.reportedBy?.name}</p>
                  <p className="text-sm text-gray-600">{report.reportedBy?.email}</p>
                </div>

                {report.retailerResponse && (
                  <div className="bg-success-50 p-4 rounded-lg border border-success-200">
                    <h5 className="font-medium mb-2">Retailer Response</h5>
                    <p className="text-sm">{report.retailerResponse.response}</p>
                  </div>
                )}
              </div>

              {/* Right */}
              <div className="space-y-4">
                {report.evidenceImages?.length > 0 && (
                  <div>
                    <h5 className="font-medium mb-2">
                      Evidence ({report.evidenceImages.length})
                    </h5>
                    <div className="grid grid-cols-2 gap-2">
                      {report.evidenceImages.map((img, i) => (
                        <img
                          key={i}
                          src={`${apiUrl}/${img.path}`}
                          alt={`Evidence ${i + 1}`}
                          className="w-full h-32 object-cover rounded"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {report.status !== 'resolved' && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium mb-3">Admin Actions</h5>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      className="input w-full mb-2"
                    >
                      <option value="">Status</option>
                      <option value="under_review">Under Review</option>
                      <option value="accepted">Accept</option>
                      <option value="rejected">Reject</option>
                    </select>

                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({ ...form, priority: e.target.value })
                      }
                      className="input w-full mb-2"
                    >
                      <option value="">Priority</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>

                    <textarea
                      value={form.notes}
                      onChange={(e) =>
                        setForm({ ...form, notes: e.target.value })
                      }
                      className="input w-full mb-2"
                      rows={2}
                      placeholder="Notes"
                    />

                    <button
                      onClick={() => onUpdate(report._id, form)}
                      className="btn btn-primary w-full mb-3"
                    >
                      Update
                    </button>

                    <textarea
                      value={resNotes}
                      onChange={(e) => setResNotes(e.target.value)}
                      className="input w-full mb-2"
                      rows={2}
                      placeholder="Resolution notes"
                    />

                    <button
                      onClick={() => onResolve(report._id, resNotes)}
                      className="btn btn-success w-full"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default ReportManagement;