import api from './api';

export const reviewService = {
  getReviews: async (params = {}) => {
    try {
      const response = await api.get('/reviews/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch reviews' 
      };
    }
  },

  getReview: async (id) => {
    try {
      const response = await api.get(`/reviews/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch review' 
      };
    }
  },

  createReview: async (reviewData) => {
    try {
      const response = await api.post('/reviews/', reviewData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create review' 
      };
    }
  },

  updateReview: async (id, reviewData) => {
    try {
      const response = await api.put(`/reviews/${id}/`, reviewData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update review' 
      };
    }
  },

  deleteReview: async (id) => {
    try {
      await api.delete(`/reviews/${id}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete review' 
      };
    }
  }
};
