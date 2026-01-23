import api, { createFormDataRequest } from './api';

const userService = {
  // Scan product
  scanProduct: async (scanData) => {
    try {
      const formData = createFormDataRequest(scanData);
      
      const response = await api.post('/user/scan-product', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Verify serial number
  verifySerial: async (productId, serialNumber) => {
    try {
      const response = await api.post('/user/verify-serial', {
        productId,
        serialNumber
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Verify product by QR code
  verifyQR: async (qrCode) => {
    try {
      const response = await api.post('/user/verify-qr', {
        qrCode
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get scan history
  getScanHistory: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/user/scan-history?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Report fake product
  reportFakeProduct: async (reportData) => {
    try {
      const formData = createFormDataRequest(reportData);
      
      const response = await api.post('/user/report-fake', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get my reports
  getMyReports: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/user/my-reports?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all products (for selection)
  getAllProducts: async () => {
    try {
      const response = await api.get('/user/products');
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default userService;