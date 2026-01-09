import api from './api';

const productService = {
  // Get all products (public/searchable)
  // Since we don't have a public products endpoint, 
  // we'll fetch from retailer endpoint for now
  getAllProducts: async (params = {}) => {
    try {
      // This will need retailer token or we create a public endpoint
      // For MVP, users will need to know product ID
      // Better approach: Search by name/brand
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/products?${queryString}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Search products by name (we'll handle this in component)
  searchProducts: async (searchTerm) => {
    try {
      const response = await api.get(`/products/search?q=${searchTerm}`);
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default productService;