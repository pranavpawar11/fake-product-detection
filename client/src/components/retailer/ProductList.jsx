import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Eye, Download, QrCode } from 'lucide-react';
import retailerService from '../../services/retailerService';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import ProductDetails from './ProductDetails';
import toast from 'react-hot-toast';

const ProductList = ({ onAddProduct }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [bulkDownloading, setBulkDownloading] = useState(false);

  const CATEGORIES = [
    'Electronics', 'Clothing', 'Footwear', 'Cosmetics', 
    'Accessories', 'Pharmaceuticals', 'Food & Beverages', 
    'Automotive', 'Toys', 'Other'
  ];

  const API_BASE_URL = process.env.REACT_APP_API_URL.replace('/api', '');

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchTerm]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (searchTerm) params.search = searchTerm;

      const response = await retailerService.getMyProducts(params);
      if (response.success) {
        setProducts(response.data.products || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p._id));
    }
  };

  const handleBulkDownload = async () => {
    if (selectedProducts.length === 0) {
      toast.error('Please select at least one product');
      return;
    }

    setBulkDownloading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/retailer/products/bulk-qr-download`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ productIds: selectedProducts })
      });

      if (!response.ok) throw new Error('Failed to download QR codes');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'QR_Codes_Bulk.zip';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(`Downloaded ${selectedProducts.length} QR codes`);
      setSelectedProducts([]);
    } catch (err) {
      toast.error(err.message || 'Failed to download QR codes');
    } finally {
      setBulkDownloading(false);
    }
  };

  const handleDownloadSingleQR = async (productId, productName) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/retailer/products/${productId}/qr-code`, {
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
      a.download = `QR_${productName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('QR code downloaded successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to download QR code');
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Products</h2>
        <div className="flex gap-2">
          {selectedProducts.length > 0 && (
            <button
              onClick={handleBulkDownload}
              disabled={bulkDownloading}
              className="btn btn-secondary flex items-center"
            >
              {bulkDownloading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5 mr-2" />
                  Download {selectedProducts.length} QR{selectedProducts.length > 1 ? 's' : ''}
                </>
              )}
            </button>
          )}
          <button
            onClick={onAddProduct}
            className="btn btn-primary flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-soft p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {products.length > 0 && (
          <div className="mt-4 flex items-center">
            <input
              type="checkbox"
              checked={selectedProducts.length === products.length && products.length > 0}
              onChange={handleSelectAll}
              className="mr-2"
            />
            <label className="text-sm text-gray-700">
              Select All ({selectedProducts.length} of {products.length})
            </label>
          </div>
        )}
      </div>

      <ErrorMessage message={error} />

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="bg-white rounded-lg shadow-soft p-12 text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Products Yet</h3>
          <p className="text-gray-600 mb-6">Start by adding your first product</p>
          <button
            onClick={onAddProduct}
            className="btn btn-primary inline-flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product._id} className="bg-white rounded-lg shadow-soft overflow-hidden hover:shadow-md transition-shadow">
              {/* Selection Checkbox */}
              <div className="p-3 bg-gray-50 border-b flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product._id)}
                    onChange={() => handleSelectProduct(product._id)}
                    className="mr-2"
                  />
                  <span className="text-xs text-gray-600">Select for bulk download</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  product.qrCode?.isEnabled 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  QR: {product.qrCode?.isEnabled ? 'ON' : 'OFF'}
                </span>
              </div>

              {/* Product Image */}
              <div className="aspect-square bg-gray-100">
                {product.productImages && product.productImages[0] ? (
                  <img
                    src={`${API_BASE_URL}/${product.productImages[0].path}`}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.brand} - {product.model}</p>
                  </div>
                  <span className="badge badge-info">{product.category}</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-600">Total Scans</p>
                    <p className="text-lg font-semibold text-gray-900">{product.totalScans || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Serial Numbers</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {product.serialNumbers?.length || 0}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="flex-1 btn btn-secondary flex items-center justify-center text-sm"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </button>
                  <button
                    onClick={() => handleDownloadSingleQR(product._id, product.name)}
                    className="btn btn-primary flex items-center justify-center text-sm px-3"
                    title="Download QR Code"
                  >
                    <QrCode className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onUpdate={() => {
            setSelectedProduct(null);
            fetchProducts();
          }}
        />
      )}
    </div>
  );
};

export default ProductList;