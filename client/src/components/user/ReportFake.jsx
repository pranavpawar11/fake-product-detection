import React, { useState } from 'react';
import { AlertTriangle, Upload, X, MapPin, Search, Camera, Info } from 'lucide-react';
import userService from '../../services/userService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const ReportFake = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    productId: '',
    scanId: '',
    title: '',
    description: ''
  });

  const [evidenceImages, setEvidenceImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + evidenceImages.length > 5) {
      toast.error('Maximum 5 evidence images allowed');
      return;
    }

    setEvidenceImages([...evidenceImages, ...files]);

    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
  };

  const removeImage = (index) => {
    const newImages = evidenceImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setEvidenceImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.productId || !formData.title || !formData.description) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const reportData = {
        productId: formData.productId.trim(),
        title: formData.title,
        description: formData.description,
        evidenceImages: evidenceImages
      };

      if (formData.scanId) {
        reportData.scanId = formData.scanId.trim();
      }

      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });

          reportData.location = JSON.stringify({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            address: 'User Location'
          });
        } catch (geoError) {
          console.log('Location not available');
        }
      }

      const response = await userService.reportFakeProduct(reportData);

      if (response.success) {
        toast.success('Report submitted successfully!');
        setSubmitted(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit report');
      toast.error(err.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const handleReportAnother = () => {
    setFormData({
      productId: '',
      scanId: '',
      title: '',
      description: ''
    });
    setEvidenceImages([]);
    setImagePreviews([]);
    setSubmitted(false);
    setError('');
  };

  if (submitted) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-12 text-center">
          <div className="inline-flex items-center justify-center bg-gradient-to-br from-green-100 to-teal-100 rounded-full p-6 mb-6">
            <AlertTriangle className="h-16 w-16 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Report Submitted!</h2>
          <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
            Thank you for helping fight counterfeits. Your report has been submitted to the retailer and admin for review.
          </p>
          <button
            onClick={handleReportAnother}
            className="px-8 py-3.5 bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
          >
            Report Another Product
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl shadow-xl p-6 text-white">
        <div className="flex items-center space-x-3 mb-3">
          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Report Fake Product</h2>
            <p className="text-red-100 text-sm">Help us fight counterfeits by reporting suspicious products</p>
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
                name="productId"
                type="text"
                required
                value={formData.productId}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-100 transition-all outline-none"
                placeholder="Enter Product ID"
                disabled={loading}
              />
            </div>
          </div>

          {/* Scan ID (Optional) */}
          <div>
            <label htmlFor="scanId" className="block text-sm font-semibold text-gray-700 mb-2">
              Scan ID <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              id="scanId"
              name="scanId"
              type="text"
              value={formData.scanId}
              onChange={handleChange}
              className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all outline-none"
              placeholder="If you scanned this product, enter scan ID"
              disabled={loading}
            />
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
              Report Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-100 transition-all outline-none"
              placeholder="e.g., Fake Product Found at Local Store"
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              required
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-100 transition-all outline-none resize-none"
              placeholder="Describe why you think this product is fake. Include details like packaging differences, quality issues, etc."
              disabled={loading}
            />
          </div>

          {/* Evidence Images */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Evidence Images <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <p className="text-sm text-gray-500 mb-4">
              Upload photos showing why the product appears fake (Max 5 images)
            </p>

            <div>
              <label className="inline-flex items-center px-6 py-3.5 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 font-semibold rounded-xl cursor-pointer hover:shadow-md transition-all">
                <Camera className="h-5 w-5 mr-2" />
                Upload Evidence
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  capture="environment"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={loading || evidenceImages.length >= 5}
                />
              </label>
            </div>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Evidence ${index + 1}`}
                      className="w-full h-32 object-cover rounded-xl border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 rounded-xl transition-all"></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Section */}
        <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            type="button"
            onClick={handleReportAnother}
            className="w-full sm:w-auto px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all"
            disabled={loading}
          >
            Clear Form
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5" />
                <span>Submit Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Warning Card */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-6">
        <h3 className="font-bold text-yellow-900 mb-3 flex items-center text-lg">
          <Info className="h-5 w-5 mr-2" />
          Important Guidelines
        </h3>
        <ul className="text-sm text-yellow-800 space-y-2">
          <li className="flex items-start">
            <span className="text-yellow-600 mr-2">•</span>
            <span>Only report products you genuinely believe are fake</span>
          </li>
          <li className="flex items-start">
            <span className="text-yellow-600 mr-2">•</span>
            <span>Provide as much detail as possible to help with investigation</span>
          </li>
          <li className="flex items-start">
            <span className="text-yellow-600 mr-2">•</span>
            <span>Include clear photos showing suspicious characteristics</span>
          </li>
          <li className="flex items-start">
            <span className="text-yellow-600 mr-2">•</span>
            <span className="font-semibold">False reports may result in account suspension</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ReportFake;