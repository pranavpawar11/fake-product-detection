import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Building, Mail, Phone, FileText, MapPin } from 'lucide-react';
import adminService from '../../services/adminService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const PendingRetailers = () => {
  const [retailers, setRetailers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPendingRetailers();
  }, []);

  const fetchPendingRetailers = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await adminService.getPendingRetailers();
      
      if (response.success) {
        setRetailers(response.data.retailers || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch pending retailers');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (retailerId) => {
    setProcessingId(retailerId);
    
    try {
      const response = await adminService.approveRetailer(retailerId);
      
      if (response.success) {
        toast.success('Retailer approved successfully!');
        // Remove from pending list
        setRetailers(retailers.filter(r => r._id !== retailerId));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to approve retailer');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Pending Retailers</h2>
        <button
          onClick={fetchPendingRetailers}
          className="btn btn-secondary"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <ErrorMessage message={error} />

      {retailers.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Retailers</h3>
          <p className="text-gray-600">All retailer applications have been processed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {retailers.map((retailer) => (
            <div key={retailer._id} className="bg-white rounded-lg shadow-soft overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary-100 p-2 rounded-full">
                      <Building className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {retailer.businessName}
                      </h3>
                      <p className="text-sm text-gray-600">{retailer.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleApprove(retailer._id)}
                      disabled={processingId === retailer._id}
                      className="btn btn-success flex items-center space-x-2"
                    >
                      {processingId === retailer._id ? (
                        <>
                          <LoadingSpinner size="sm" />
                          <span>Approving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          <span>Approve</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span>{retailer.email}</span>
                  </div>

                  {retailer.phone && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span>{retailer.phone}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <span>License: {retailer.businessLicense}</span>
                  </div>

                  {retailer.address && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{retailer.address}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Registered: {new Date(retailer.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingRetailers;