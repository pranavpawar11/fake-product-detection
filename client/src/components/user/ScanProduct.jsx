import React, { useState } from 'react';
import { 
  Camera, 
  Upload, 
  X, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Search,
  Scan,
  Sparkles,
  ShieldCheck,
  Info
} from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const ScanProduct = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [productId, setProductId] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [scanImage, setScanImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [scanResult, setScanResult] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        toast.error('Please upload a JPEG or PNG image');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }

      setScanImage(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const removeImage = () => {
    setScanImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!productId) {
      setError('Please enter a Product ID');
      return;
    }

    if (!scanImage) {
      setError('Please upload an image to scan');
      return;
    }

    setLoading(true);

    try {
      const scanData = {
        productId: productId.trim(),
        scanImage: scanImage,
      };

      if (serialNumber) {
        scanData.serialNumber = serialNumber.trim();
      }

      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });

          scanData.location = JSON.stringify({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            address: 'User Location'
          });
        } catch (geoError) {
          console.log('Location not available:', geoError);
        }
      }

      const response = await userService.scanProduct(scanData);

      if (response.success) {
        setScanResult(response.data.scan);
        setStep(2);
        toast.success('Product scanned successfully!');
      }
    } catch (err) {
      setError(err.message || 'Failed to scan product. Please try again.');
      toast.error(err.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  const handleScanAnother = () => {
    setStep(1);
    setProductId('');
    setSerialNumber('');
    setScanImage(null);
    setImagePreview(null);
    setScanResult(null);
    setError('');
  };

  const getResultColor = (result) => {
    switch (result) {
      case 'Genuine': return 'success';
      case 'Suspicious': return 'warning';
      case 'Fake': return 'danger';
      default: return 'info';
    }
  };

  const getResultIcon = (result) => {
    switch (result) {
      case 'Genuine': return <CheckCircle className="h-16 w-16" />;
      case 'Suspicious': return <AlertTriangle className="h-16 w-16" />;
      case 'Fake': return <XCircle className="h-16 w-16" />;
      default: return <Scan className="h-16 w-16" />;
    }
  };

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  if (step === 1) {
    return (
      <div className="space-y-6">
        {/* Header Card */}
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Product Scanner</h2>
              <p className="text-blue-100 text-sm">Verify authenticity with artificial intelligence</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 space-y-6">
            <ErrorMessage message={error} />

            {/* Product ID Input */}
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
                  className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all outline-none"
                  placeholder="Enter Product ID (e.g., 65abc123...)"
                  disabled={loading}
                />
              </div>
              <div className="mt-2 flex items-start space-x-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p>Find the Product ID on the product packaging or from the retailer</p>
              </div>
            </div>

            {/* Serial Number (Optional) */}
            <div>
              <label htmlFor="serialNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                Serial Number <span className="text-gray-400 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <ShieldCheck className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="serialNumber"
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all outline-none"
                  placeholder="Enter serial number for additional verification"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Image <span className="text-red-500">*</span>
              </label>
              <p className="text-sm text-gray-500 mb-4">
                Upload a clear image of the product you want to verify
              </p>

              {!imagePreview ? (
                <label className="flex flex-col items-center justify-center w-full h-64 border-3 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <div className="bg-blue-50 group-hover:bg-blue-100 p-4 rounded-xl mb-4 transition-colors">
                      <Upload className="h-10 w-10 text-blue-500" />
                    </div>
                    <p className="mb-2 text-base font-medium text-gray-700 text-center px-4">
                      <span className="text-blue-600">Click to upload</span> or take a photo
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG (MAX. 5MB)</p>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    capture="environment"
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={loading}
                  />
                </label>
              ) : (
                <div className="relative group">
                  <img
                    src={imagePreview}
                    alt="Product to scan"
                    className="w-full h-64 object-contain rounded-2xl border-2 border-gray-200 bg-gray-50"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-3 right-3 bg-red-500 text-white p-2.5 rounded-xl hover:bg-red-600 transition-all shadow-lg opacity-0 group-hover:opacity-100"
                    disabled={loading}
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 rounded-2xl transition-all"></div>
                </div>
              )}
            </div>
          </div>

          {/* Submit Section */}
          <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              type="button"
              onClick={() => {
                setProductId('');
                setSerialNumber('');
                removeImage();
                setError('');
              }}
              className="w-full sm:w-auto px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all"
              disabled={loading}
            >
              Clear Form
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !scanImage || !productId}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  <span>Scanning with AI...</span>
                </>
              ) : (
                <>
                  <Camera className="h-5 w-5" />
                  <span>Scan Product</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-2xl p-6">
          <h3 className="font-bold text-purple-900 mb-3 flex items-center">
            <Info className="h-5 w-5 mr-2" />
            How AI Scanning Works
          </h3>
          <ol className="text-sm text-purple-800 space-y-2">
            <li className="flex items-start">
              <span className="bg-purple-200 text-purple-900 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-xs">1</span>
              <span>Enter the Product ID from packaging or retailer</span>
            </li>
            <li className="flex items-start">
              <span className="bg-purple-200 text-purple-900 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-xs">2</span>
              <span>Upload or take a clear photo of the product</span>
            </li>
            <li className="flex items-start">
              <span className="bg-purple-200 text-purple-900 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-xs">3</span>
              <span>Our AI compares your image with authentic product images</span>
            </li>
            <li className="flex items-start">
              <span className="bg-purple-200 text-purple-900 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 flex-shrink-0 text-xs">4</span>
              <span>Get instant authenticity results with match score</span>
            </li>
          </ol>
        </div>
      </div>
    );
  }

  // Step 2: Scan Results
  const resultColor = getResultColor(scanResult?.authenticityResult);
  const resultIcon = getResultIcon(scanResult?.authenticityResult);

  return (
    <div className="space-y-6">
      {/* Result Card */}
      <div className={`bg-white rounded-2xl shadow-xl overflow-hidden border-t-4 ${
        resultColor === 'success' ? 'border-green-500' : 
        resultColor === 'warning' ? 'border-yellow-500' : 
        'border-red-500'
      }`}>
        <div className="p-6 sm:p-8">
          {/* Result Icon & Status */}
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center mb-4 ${
              resultColor === 'success' ? 'text-green-500' : 
              resultColor === 'warning' ? 'text-yellow-500' : 
              'text-red-500'
            }`}>
              {resultIcon}
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">
              {scanResult?.authenticityResult}
            </h3>
            <p className="text-lg text-gray-600">
              AI Match Score: <span className="font-bold text-2xl">{scanResult?.aiMatchScore}%</span>
            </p>
          </div>

          {/* Score Bar */}
          <div className="mb-8">
            <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
              <div
                className={`h-6 rounded-full transition-all duration-1000 ${
                  resultColor === 'success' ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                  resultColor === 'warning' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                  'bg-gradient-to-r from-red-400 to-red-600'
                }`}
                style={{ width: `${scanResult?.aiMatchScore}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-600 mt-2 font-medium">
              <span>0%</span>
              <span>75% Suspicious</span>
              <span>90% Genuine</span>
              <span>100%</span>
            </div>
          </div>

          {/* Result Message */}
          <div className={`rounded-xl p-4 mb-8 ${
            resultColor === 'success' ? 'bg-green-50 border-2 border-green-200' : 
            resultColor === 'warning' ? 'bg-yellow-50 border-2 border-yellow-200' : 
            'bg-red-50 border-2 border-red-200'
          }`}>
            <p className={`font-medium ${
              resultColor === 'success' ? 'text-green-800' : 
              resultColor === 'warning' ? 'text-yellow-800' : 
              'text-red-800'
            }`}>
              {scanResult?.authenticityResult === 'Genuine' && 
                '✅ This product appears to be authentic based on our AI analysis.'}
              {scanResult?.authenticityResult === 'Suspicious' && 
                '⚠️ This product shows some inconsistencies. We recommend additional verification.'}
              {scanResult?.authenticityResult === 'Fake' && 
                '❌ This product appears to be counterfeit. We strongly recommend not purchasing it.'}
            </p>
          </div>

          {/* Product Details */}
          <div className="border-t-2 border-gray-100 pt-6 space-y-6">
            <h4 className="font-bold text-gray-900 text-lg">Product Information</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl">
                <p className="text-xs text-gray-600 mb-1 font-medium">Product Name</p>
                <p className="font-semibold text-gray-900">{scanResult?.product?.name}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <p className="text-xs text-gray-600 mb-1 font-medium">Brand</p>
                <p className="font-semibold text-gray-900">{scanResult?.product?.brand}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <p className="text-xs text-gray-600 mb-1 font-medium">Model</p>
                <p className="font-semibold text-gray-900">{scanResult?.product?.model}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl">
                <p className="text-xs text-gray-600 mb-1 font-medium">Category</p>
                <p className="font-semibold text-gray-900">{scanResult?.product?.category}</p>
              </div>
            </div>

            {/* Serial Verification Result */}
            {scanResult?.serialVerification && (
              <div className={`rounded-xl p-4 ${
                scanResult.serialVerification.isValid 
                  ? 'bg-green-50 border-2 border-green-200' 
                  : 'bg-red-50 border-2 border-red-200'
              }`}>
                <p className={`font-semibold ${
                  scanResult.serialVerification.isValid ? 'text-green-800' : 'text-red-800'
                }`}>
                  {scanResult.serialVerification.isValid 
                    ? '✅ Serial number verified successfully'
                    : '❌ Serial number not found or invalid'}
                </p>
              </div>
            )}
          </div>

          {/* Scanned Image */}
          <div className="border-t-2 border-gray-100 pt-6 mt-6">
            <h4 className="font-bold text-gray-900 mb-4 text-lg">Your Scanned Image</h4>
            <img
              src={`${API_BASE_URL}${scanResult?.scannedImage}`}
              alt="Scanned product"
              className="w-full max-w-md mx-auto rounded-xl border-2 border-gray-200 shadow-lg"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            onClick={handleScanAnother}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
          >
            Scan Another Product
          </button>
          {scanResult?.authenticityResult !== 'Genuine' && (
            <button
              className="w-full sm:w-auto px-6 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 hover:shadow-lg transition-all"
              onClick={() => {
                toast('Report feature coming soon!');
              }}
            >
              Report This Product
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScanProduct;