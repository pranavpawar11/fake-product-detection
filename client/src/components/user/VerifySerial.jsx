import React, { useState } from 'react';
import { Shield, Search, CheckCircle, XCircle, Sparkles, Info, ShieldCheck } from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const VerifySerial = () => {
  const [productId, setProductId] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!productId || !serialNumber) {
      setError('Please enter both Product ID and Serial Number');
      return;
    }

    setLoading(true);

    try {
      const response = await userService.verifySerial(productId.trim(), serialNumber.trim());

      if (response.success) {
        setResult(response.data);
        toast.success('Verification complete');
      }
    } catch (err) {
      setError(err.message || 'Verification failed');
      toast.error(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setProductId('');
    setSerialNumber('');
    setResult(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-3">
          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Serial Number Verification</h2>
            <p className="text-green-100 text-sm">Quick authenticity check using serial numbers</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 space-y-6">
          <ErrorMessage message={error} />

          {/* Product ID */}
          <div>
            <label htmlFor="productId" className="block text-sm font-semibold text-gray-700 mb-2">
              Product ID <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="productId"
                type="text"
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all outline-none"
                placeholder="Enter Product ID"
                disabled={loading}
              />
            </div>
          </div>

          {/* Serial Number */}
          <div>
            <label htmlFor="serialNumber" className="block text-sm font-semibold text-gray-700 mb-2">
              Serial Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Shield className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="serialNumber"
                type="text"
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-teal-500 focus:ring-4 focus:ring-teal-100 transition-all outline-none"
                placeholder="Enter serial number"
                disabled={loading}
              />
            </div>
            <div className="mt-2 flex items-start space-x-2 text-sm text-gray-600 bg-teal-50 p-3 rounded-lg">
              <Info className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <p>Serial numbers are usually found on product packaging or labels</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            type="button"
            onClick={handleClear}
            className="w-full sm:w-auto px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all"
            disabled={loading}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleVerify}
            disabled={loading || !productId || !serialNumber}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <Shield className="h-5 w-5" />
                <span>Verify</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className={`bg-white rounded-2xl shadow-xl overflow-hidden border-t-4 ${
          result.isValid ? 'border-green-500' : 'border-red-500'
        }`}>
          <div className="p-6 sm:p-8">
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center mb-4 ${
                result.isValid ? 'text-green-500' : 'text-red-500'
              }`}>
                {result.isValid ? (
                  <CheckCircle className="h-20 w-20" />
                ) : (
                  <XCircle className="h-20 w-20" />
                )}
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {result.isValid ? 'Valid Serial Number' : 'Invalid Serial Number'}
              </h3>
              <p className="text-lg text-gray-600">{result.message}</p>
            </div>

            {result.isValid && result.product && (
              <div className="border-t-2 border-gray-100 pt-6 space-y-6">
                <h4 className="font-bold text-gray-900 text-lg flex items-center">
                  <Sparkles className="h-5 w-5 mr-2 text-green-600" />
                  Verified Product Information
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-teal-50 p-4 rounded-xl border border-green-200">
                    <p className="text-xs text-gray-600 mb-1 font-medium">Product Name</p>
                    <p className="font-bold text-gray-900">{result.product.name}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1 font-medium">Brand</p>
                    <p className="font-bold text-gray-900">{result.product.brand}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1 font-medium">Model</p>
                    <p className="font-bold text-gray-900">{result.product.model}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p className="text-xs text-gray-600 mb-1 font-medium">Category</p>
                    <p className="font-bold text-gray-900">{result.product.category}</p>
                  </div>
                </div>

                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-green-800">
                    ✅ This serial number is registered and authentic
                  </p>
                </div>
              </div>
            )}

            {!result.isValid && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
                <p className="text-sm font-semibold text-red-800 mb-2">
                  ⚠️ This serial number could not be verified
                </p>
                <p className="text-xs text-red-700">
                  The serial number may be invalid, not registered, or the product may be counterfeit. Please verify with the manufacturer or retailer.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-gradient-to-br from-teal-50 to-green-50 border-2 border-teal-200 rounded-2xl p-6">
        <h3 className="font-bold text-teal-900 mb-3 flex items-center">
          <Info className="h-5 w-5 mr-2" />
          Quick Tips
        </h3>
        <ul className="text-sm text-teal-800 space-y-2">
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>Serial numbers are usually found on product packaging or labels</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>This verification doesn't require uploading an image</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>Results are instant and accurate</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>For additional verification, use our AI scanning feature</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default VerifySerial;