import React, { useState, useRef } from 'react';
import { Shield, Search, CheckCircle, XCircle, Sparkles, Info, ShieldCheck, QrCode, Camera, Upload, X } from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const VerifySerial = () => {
  const [verifyMode, setVerifyMode] = useState('serial'); // 'serial' or 'qr'
  const [productId, setProductId] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [qrImagePreview, setQrImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleVerifySerial = async (e) => {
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

  const handleVerifyQR = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!qrCode) {
      setError('Please enter or scan a QR code');
      return;
    }

    setLoading(true);

    try {
      const response = await userService.verifyQR(qrCode.trim());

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

  const handleScanQR = async () => {
    // Check if device supports camera
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast.error('Camera not supported on this device. Please upload a QR code image instead.');
      return;
    }

    try {
      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });

      // Create video element
      const video = document.createElement('video');
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      video.play();

      // Wait for video to be ready
      await new Promise(resolve => {
        video.onloadedmetadata = resolve;
      });

      // Import QR code scanner library dynamically
      const QrScanner = (await import('qr-scanner')).default;

      // Scan QR code from video stream
      QrScanner.scanImage(video, { returnDetailedScanResult: true })
        .then(result => {
          setQrCode(result.data);
          stream.getTracks().forEach(track => track.stop());
          toast.success('QR code scanned successfully');
        })
        .catch(err => {
          console.error('QR scan error:', err);
          toast.error('Failed to scan QR code. Please try uploading an image instead.');
          stream.getTracks().forEach(track => track.stop());
        });

    } catch (err) {
      console.error('Camera error:', err);
      toast.error('Failed to access camera. Please upload a QR code image instead.');
    }
  };

  const handleQRImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Set preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setQrImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);

    // Store file
    setQrImage(file);

    // Try to scan QR code from image
    try {
      const QrScanner = (await import('qr-scanner')).default;
      const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
      setQrCode(result.data);
      toast.success('QR code detected in image');
    } catch (err) {
      console.error('QR decode error:', err);
      toast.warning('Could not detect QR code in image. Please enter manually or try another image.');
    }
  };

  const removeQRImage = () => {
    setQrImage(null);
    setQrImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    setProductId('');
    setSerialNumber('');
    setQrCode('');
    setResult(null);
    setError('');
    setQrImage(null);
    setQrImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
            <h2 className="text-2xl font-bold">Product Verification</h2>
            <p className="text-green-100 text-sm">Verify authenticity using serial number or QR code</p>
          </div>
        </div>
      </div>

      {/* Mode Selection */}
      <div className="bg-white rounded-2xl shadow-xl p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setVerifyMode('serial')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
              verifyMode === 'serial'
                ? 'bg-gradient-to-r from-green-500 to-teal-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Shield className="h-5 w-5 inline mr-2" />
            Serial No.
          </button>
          <button
            onClick={() => setVerifyMode('qr')}
            className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
              verifyMode === 'qr'
                ? 'bg-gradient-to-r from-green-500 to-teal-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <QrCode className="h-5 w-5 inline mr-2" />
            QR Code
          </button>
        </div>
      </div>

      {/* Verification Form */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 space-y-6">
          <ErrorMessage message={error} />

          {verifyMode === 'serial' ? (
            <>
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
            </>
          ) : (
            <>
              {/* QR Code */}
              <div>
                <label htmlFor="qrCode" className="block text-sm font-semibold text-gray-700 mb-2">
                  QR Code <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <QrCode className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="qrCode"
                    type="text"
                    required
                    value={qrCode}
                    onChange={(e) => setQrCode(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all outline-none"
                    placeholder="Scan, upload, or enter QR code manually"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* QR Image Preview */}
              {qrImagePreview && (
                <div className="relative">
                  <div className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50">
                    <div className="flex items-start space-x-4">
                      <img 
                        src={qrImagePreview} 
                        alt="QR Code Preview" 
                        className="w-32 h-32 object-contain rounded-lg border border-gray-300"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 mb-1">Uploaded QR Code Image</p>
                        <p className="text-xs text-gray-600 mb-2">
                          {qrCode ? '✓ QR code detected and extracted' : 'QR code detection in progress...'}
                        </p>
                        <button
                          onClick={removeQRImage}
                          className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Remove Image
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Upload QR Image */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleQRImageUpload}
                    className="hidden"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
                  >
                    <Upload className="h-5 w-5" />
                    <span>Upload QR Image</span>
                  </button>
                </div>

                {/* Scan with Camera */}
                <button
                  type="button"
                  onClick={handleScanQR}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
                >
                  <Camera className="h-5 w-5" />
                  <span>Scan with Camera</span>
                </button>
              </div>

              <div className="flex items-start space-x-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p>Upload a QR code image from your device, scan using camera, or enter the code manually</p>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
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
            onClick={verifyMode === 'serial' ? handleVerifySerial : handleVerifyQR}
            disabled={loading || (verifyMode === 'serial' ? (!productId || !serialNumber) : !qrCode)}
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
                {result.isValid ? 'Verified Authentic' : result.warning || 'Not Verified'}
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
                    ✅ This product is registered and authentic
                  </p>
                </div>
              </div>
            )}

            {!result.isValid && result.product && (
              <div className="border-t-2 border-gray-100 pt-6">
                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6">
                  <p className="text-sm font-semibold text-yellow-800 mb-2">
                    ⚠️ Warning: {result.warning}
                  </p>
                  <p className="text-xs text-yellow-700 mb-4">{result.message}</p>
                  
                  {result.product && (
                    <div className="mt-4 pt-4 border-t border-yellow-200">
                      <p className="text-xs font-medium text-yellow-800 mb-2">Product Information:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-yellow-700">
                        <div><strong>Name:</strong> {result.product.name}</div>
                        <div><strong>Brand:</strong> {result.product.brand}</div>
                        <div><strong>Model:</strong> {result.product.model}</div>
                        <div><strong>Category:</strong> {result.product.category}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!result.isValid && !result.product && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
                <p className="text-sm font-semibold text-red-800 mb-2">
                  ⚠️ This {verifyMode === 'qr' ? 'QR code' : 'serial number'} could not be verified
                </p>
                <p className="text-xs text-red-700">
                  The {verifyMode === 'qr' ? 'QR code' : 'serial number'} may be invalid, not registered, or the product may be counterfeit. Please verify with the manufacturer or retailer.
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
            <span>Use QR code upload or scanning for fastest verification</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>On desktop/laptop? Upload a photo of the QR code</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>On mobile? Use camera to scan QR codes directly</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>Serial numbers are found on product packaging or labels</span>
          </li>
          <li className="flex items-start">
            <span className="text-teal-600 mr-2">•</span>
            <span>Results are instant and accurate</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default VerifySerial;