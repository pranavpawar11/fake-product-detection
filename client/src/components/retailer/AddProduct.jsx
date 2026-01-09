import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Package } from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Footwear',
  'Cosmetics',
  'Accessories',
  'Pharmaceuticals',
  'Food & Beverages',
  'Automotive',
  'Toys',
  'Other'
];

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    model: '',
    brand: '',
    description: ''
  });

  const [productImages, setProductImages] = useState([]);
  const [packagingImages, setPackagingImages] = useState([]);
  const [productImagePreviews, setProductImagePreviews] = useState([]);
  const [packagingImagePreviews, setPackagingImagePreviews] = useState([]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleProductImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + productImages.length > 5) {
      toast.error('Maximum 5 product images allowed');
      return;
    }

    // Add new files
    setProductImages([...productImages, ...files]);

    // Create previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setProductImagePreviews([...productImagePreviews, ...newPreviews]);
  };

  const handlePackagingImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + packagingImages.length > 5) {
      toast.error('Maximum 5 packaging images allowed');
      return;
    }

    setPackagingImages([...packagingImages, ...files]);

    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPackagingImagePreviews([...packagingImagePreviews, ...newPreviews]);
  };

  const removeProductImage = (index) => {
    const newImages = productImages.filter((_, i) => i !== index);
    const newPreviews = productImagePreviews.filter((_, i) => i !== index);
    setProductImages(newImages);
    setProductImagePreviews(newPreviews);
  };

  const removePackagingImage = (index) => {
    const newImages = packagingImages.filter((_, i) => i !== index);
    const newPreviews = packagingImagePreviews.filter((_, i) => i !== index);
    setPackagingImages(newImages);
    setPackagingImagePreviews(newPreviews);
  };

  const validateForm = () => {
    if (!formData.name || !formData.category || !formData.model || !formData.brand) {
      setError('Please fill in all required fields');
      return false;
    }

    if (productImages.length === 0) {
      setError('Please upload at least one product image');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const productData = {
        ...formData,
        productImages: productImages,
        packagingImages: packagingImages
      };

      const response = await retailerService.addProduct(productData);

      if (response.success) {
        toast.success('Product added successfully!');
        navigate('/retailer', { state: { tab: 'products' } });
      }
    } catch (err) {
      setError(err.message || 'Failed to add product');
      toast.error(err.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Add New Product</h2>
        <button
          onClick={() => navigate('/retailer')}
          className="btn btn-secondary"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-soft p-6 space-y-6">
        <ErrorMessage message={error} />

        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="input"
                placeholder="e.g., iPhone 15 Pro Max"
                disabled={loading}
              />
            </div>

            {/* Brand */}
            <div>
              <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-2">
                Brand *
              </label>
              <input
                id="brand"
                name="brand"
                type="text"
                required
                value={formData.brand}
                onChange={handleChange}
                className="input"
                placeholder="e.g., Apple"
                disabled={loading}
              />
            </div>

            {/* Model */}
            <div>
              <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-2">
                Model Number *
              </label>
              <input
                id="model"
                name="model"
                type="text"
                required
                value={formData.model}
                onChange={handleChange}
                className="input"
                placeholder="e.g., A2849"
                disabled={loading}
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                id="category"
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="input"
                disabled={loading}
              >
                <option value="">Select category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="input"
              placeholder="Optional product description"
              disabled={loading}
            />
          </div>
        </div>

        {/* Product Images */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Product Images *</h3>
          <p className="text-sm text-gray-600">
            Upload clear images of the product. These will be used for AI comparison. (Max 5 images)
          </p>

          {/* Upload Button */}
          <div>
            <label className="btn btn-secondary cursor-pointer inline-flex items-center">
              <Upload className="h-5 w-5 mr-2" />
              Upload Product Images
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                multiple
                onChange={handleProductImageChange}
                className="hidden"
                disabled={loading || productImages.length >= 5}
              />
            </label>
          </div>

          {/* Image Previews */}
          {productImagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {productImagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Product ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeProductImage(index)}
                    className="absolute top-2 right-2 bg-danger-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Packaging Images */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Packaging Images (Optional)</h3>
          <p className="text-sm text-gray-600">
            Upload images of the product packaging/box. (Max 5 images)
          </p>

          <div>
            <label className="btn btn-secondary cursor-pointer inline-flex items-center">
              <Upload className="h-5 w-5 mr-2" />
              Upload Packaging Images
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                multiple
                onChange={handlePackagingImageChange}
                className="hidden"
                disabled={loading || packagingImages.length >= 5}
              />
            </label>
          </div>

          {packagingImagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {packagingImagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Packaging ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removePackagingImage(index)}
                    className="absolute top-2 right-2 bg-danger-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/retailer')}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary flex items-center"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Adding Product...
              </>
            ) : (
              <>
                <Package className="h-5 w-5 mr-2" />
                Add Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;