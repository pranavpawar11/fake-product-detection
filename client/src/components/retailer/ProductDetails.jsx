import React, { useState } from 'react';
import { X, Plus, Trash2, Save, Download, Power, PowerOff, QrCode } from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const ProductDetails = ({ product, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Product details editing
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: product.name,
    brand: product.brand,
    model: product.model,
    category: product.category,
    description: product.description || '',
    isActive: product.isActive
  });

  // Serial numbers
  const [serialNumbers, setSerialNumbers] = useState([{ code: '', type: 'serial' }]);
  const [addingSerials, setAddingSerials] = useState(false);
  const [qrEnabled, setQrEnabled] = useState(product.qrCode?.isEnabled ?? true);

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  const handleUpdateProduct = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await retailerService.updateProduct(product._id, formData);

      if (response.success) {
        toast.success('Product updated successfully');
        setEditMode(false);
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      setError(err.message || 'Failed to update product');
      toast.error(err.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSerialNumbers = async () => {
    const validSerials = serialNumbers.filter(s => s.code.trim());
    
    if (validSerials.length === 0) {
      toast.error('Please enter at least one serial number');
      return;
    }

    setAddingSerials(true);

    try {
      const response = await retailerService.addSerialNumbers(product._id, validSerials);

      if (response.success) {
        toast.success(`${validSerials.length} serial numbers added`);
        setSerialNumbers([{ code: '', type: 'serial' }]);
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to add serial numbers');
    } finally {
      setAddingSerials(false);
    }
  };

  const handleToggleQR = async () => {
    try {
      const response = await retailerService.toggleQRStatus(product._id);
      if (response.success) {
        setQrEnabled(response.data.isEnabled);
        toast.success(`QR code ${response.data.isEnabled ? 'enabled' : 'disabled'}`);
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to toggle QR status');
    }
  };

  const handleDownloadQR = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/retailer/products/${product._id}/qr-code`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) throw new Error('Failed to download QR code');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `QR_${product.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('QR code downloaded successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to download QR code');
    }
  };

  const addSerialField = () => {
    setSerialNumbers([...serialNumbers, { code: '', type: 'serial' }]);
  };

  const removeSerialField = (index) => {
    setSerialNumbers(serialNumbers.filter((_, i) => i !== index));
  };

  const updateSerialField = (index, field, value) => {
    const updated = [...serialNumbers];
    updated[index][field] = value;
    setSerialNumbers(updated);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900">Product Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-4 lg:px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'details'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'qr'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            QR Code
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'images'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Images
          </button>
          <button
            onClick={() => setActiveTab('serials')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'serials'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Serials ({product.serialNumbers?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'stats'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Stats
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          <ErrorMessage message={error} />

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              {editMode ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                      <input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                      <input
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                      <input
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="input"
                      >
                        <option>Electronics</option>
                        <option>Clothing</option>
                        <option>Footwear</option>
                        <option>Cosmetics</option>
                        <option>Accessories</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input"
                      rows={3}
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="mr-2"
                    />
                    <label className="text-sm text-gray-700">Product is active</label>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleUpdateProduct} disabled={loading} className="btn btn-primary">
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </button>
                    <button onClick={() => setEditMode(false)} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Product Name</p>
                      <p className="font-medium text-gray-900">{product.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Brand</p>
                      <p className="font-medium text-gray-900">{product.brand}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Model</p>
                      <p className="font-medium text-gray-900">{product.model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Category</p>
                      <p className="font-medium text-gray-900">{product.category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span className={`badge ${product.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Created</p>
                      <p className="font-medium text-gray-900">{new Date(product.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {product.description && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Description</p>
                      <p className="text-gray-900">{product.description}</p>
                    </div>
                  )}
                  <button onClick={() => setEditMode(true)} className="btn btn-primary">
                    Edit Details
                  </button>
                </>
              )}
            </div>
          )}

          {/* QR Code Tab */}
          {activeTab === 'qr' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-500 p-3 rounded-lg">
                      <QrCode className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">Product QR Code</h3>
                      <p className="text-sm text-gray-600">Unique identifier for this product</p>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleQR}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      qrEnabled 
                        ? 'bg-green-500 hover:bg-green-600 text-white' 
                        : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                    }`}
                  >
                    {qrEnabled ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
                    <span>{qrEnabled ? 'Enabled' : 'Disabled'}</span>
                  </button>
                </div>

                <div className="bg-white p-4 rounded-lg mb-4">
                  <p className="text-sm text-gray-600 mb-1">QR Code ID</p>
                  <p className="font-mono font-medium text-gray-900">{product.qrCode?.code || `QR-${product._id}`}</p>
                </div>

                {!qrEnabled && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-yellow-800">
                      ⚠️ QR code is currently disabled. Users scanning this QR will see a warning message.
                    </p>
                  </div>
                )}

                <button
                  onClick={handleDownloadQR}
                  className="btn btn-primary w-full flex items-center justify-center"
                >
                  <Download className="h-5 w-5 mr-2" />
                  Download QR Code (PDF)
                </button>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">How it works</h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span>Each product has a unique QR code generated automatically</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span>Users can scan the QR code to instantly verify product authenticity</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span>You can enable/disable the QR code anytime to control verification</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span>Download and print the QR code to attach to your products</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* Images Tab */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Product Images</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {product.productImages?.map((img, idx) => (
                    <img
                      key={idx}
                      src={`${API_BASE_URL}/${img.path}`}
                      alt={`Product ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              </div>
              {product.packagingImages?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Packaging Images</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {product.packagingImages.map((img, idx) => (
                      <img
                        key={idx}
                        src={`${API_BASE_URL}/${img.path}`}
                        alt={`Packaging ${idx + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Serials Tab */}
          {activeTab === 'serials' && (
            <div className="space-y-4">
              {/* Existing Serials */}
              {product.serialNumbers?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Existing Serial Numbers</h3>
                  <div className="space-y-2">
                    {product.serialNumbers.map((serial, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{serial.code}</p>
                          <p className="text-xs text-gray-600 capitalize">{serial.type}</p>
                        </div>
                        <span className={`badge ${serial.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {serial.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add New Serials */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Add Serial Numbers</h3>
                <div className="space-y-3">
                  {serialNumbers.map((serial, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        value={serial.code}
                        onChange={(e) => updateSerialField(idx, 'code', e.target.value)}
                        placeholder="Enter serial number"
                        className="input flex-1"
                      />
                      <select
                        value={serial.type}
                        onChange={(e) => updateSerialField(idx, 'type', e.target.value)}
                        className="input w-32"
                      >
                        <option value="serial">Serial</option>
                        <option value="qr">QR</option>
                        <option value="barcode">Barcode</option>
                      </select>
                      {serialNumbers.length > 1 && (
                        <button
                          onClick={() => removeSerialField(idx)}
                          className="btn btn-danger p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={addSerialField} className="btn btn-secondary">
                    <Plus className="h-4 w-4 mr-2" />
                    Add More
                  </button>
                  <button onClick={handleAddSerialNumbers} disabled={addingSerials} className="btn btn-primary">
                    {addingSerials ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                    Save Serial Numbers
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Scans</p>
                <p className="text-2xl font-bold text-gray-900">{product.totalScans || 0}</p>
              </div>
              <div className="bg-success-50 p-4 rounded-lg">
                <p className="text-sm text-success-600">Genuine</p>
                <p className="text-2xl font-bold text-success-700">{product.genuineScans || 0}</p>
              </div>
              <div className="bg-warning-50 p-4 rounded-lg">
                <p className="text-sm text-warning-600">Suspicious</p>
                <p className="text-2xl font-bold text-warning-700">{product.suspiciousScans || 0}</p>
              </div>
              <div className="bg-danger-50 p-4 rounded-lg">
                <p className="text-sm text-danger-600">Fake</p>
                <p className="text-2xl font-bold text-danger-700">{product.fakeScans || 0}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;