import api, { createFormDataRequest } from './api';

const retailerService = {
  // Add new product
  addProduct: async (productData) => {
    try {
      // Create FormData for file uploads
      const formData = createFormDataRequest(productData);
      
      const response = await api.post('/retailer/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all products
  getMyProducts: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/retailer/products?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get single product
  getProduct: async (productId) => {
    try {
      const response = await api.get(`/retailer/products/${productId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Update product
  updateProduct: async (productId, productData) => {
    try {
      const formData = createFormDataRequest(productData);
      
      const response = await api.put(`/retailer/products/${productId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Add serial numbers
  addSerialNumbers: async (productId, serialNumbers) => {
    try {
      const response = await api.post(`/retailer/products/${productId}/serial-numbers`, {
        serialNumbers
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get scan activity
  getScanActivity: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/retailer/scan-activity?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get reports
  getReports: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/retailer/reports?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Respond to report
  respondToReport: async (reportId, response, action) => {
    try {
      const apiResponse = await api.put(`/retailer/reports/${reportId}/respond`, {
        response,
        action
      });
      return apiResponse;
    } catch (error) {
      throw error;
    }
  },

  // Get analytics
  getAnalytics: async () => {
    try {
      const response = await api.get('/retailer/analytics');
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default retailerService;