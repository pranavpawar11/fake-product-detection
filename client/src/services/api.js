import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // Handle 401 Unauthorized - Token expired or invalid
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject({ message: 'Session expired. Please login again.' });
      }
      
      // Handle 403 Forbidden
      if (status === 403) {
        return Promise.reject({ 
          message: data.message || 'You do not have permission to perform this action.' 
        });
      }
      
      // Handle 404 Not Found
      if (status === 404) {
        return Promise.reject({ message: data.message || 'Resource not found.' });
      }
      
      // Handle 500 Internal Server Error
      if (status >= 500) {
        return Promise.reject({ 
          message: 'Server error. Please try again later.' 
        });
      }
      
      // Return error message from server
      return Promise.reject({ 
        message: data.message || 'An error occurred. Please try again.' 
      });
    } else if (error.request) {
      // Request made but no response received
      return Promise.reject({ 
        message: 'Network error. Please check your connection.' 
      });
    } else {
      // Something else happened
      return Promise.reject({ 
        message: error.message || 'An unexpected error occurred.' 
      });
    }
  }
);

// Helper function for multipart/form-data requests (file uploads)
export const createFormDataRequest = (data) => {
  const formData = new FormData();
  
  Object.keys(data).forEach(key => {
    const value = data[key];
    
    // Handle file uploads
    if (value instanceof File) {
      formData.append(key, value);
    }
    // Handle array of files
    else if (Array.isArray(value) && value[0] instanceof File) {
      value.forEach(file => {
        formData.append(key, file);
      });
    }
    // Handle objects (convert to JSON string)
    else if (typeof value === 'object' && value !== null) {
      formData.append(key, JSON.stringify(value));
    }
    // Handle primitive values
    else {
      formData.append(key, value);
    }
  });
  
  return formData;
};

// Export configured axios instance
export default api;