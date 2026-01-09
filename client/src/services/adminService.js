import api from './api';

const adminService = {
  // Get pending retailers
  getPendingRetailers: async () => {
    try {
      const response = await api.get('/admin/pending-retailers');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Approve retailer
  approveRetailer: async (retailerId) => {
    try {
      const response = await api.put(`/admin/approve-retailer/${retailerId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Block/unblock user
  blockUser: async (userId, block) => {
    try {
      const response = await api.put(`/admin/block-user/${userId}`, { block });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all users
  getAllUsers: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/admin/users?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all reports
  getAllReports: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/admin/reports?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Update report status
  updateReportStatus: async (reportId, data) => {
    try {
      const response = await api.put(`/admin/reports/${reportId}`, data);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Resolve report
  resolveReport: async (reportId, resolutionNotes) => {
    try {
      const response = await api.put(`/admin/reports/${reportId}/resolve`, {
        resolutionNotes
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get system analytics
  getSystemAnalytics: async () => {
    try {
      const response = await api.get('/admin/analytics');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get location analytics
  getLocationAnalytics: async () => {
    try {
      const response = await api.get('/admin/analytics/location');
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default adminService;