import api from './api';

export const promotionService = {
  getPromotions: async (params = {}) => {
    try {
      const response = await api.get('/promotions/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch promotions' 
      };
    }
  },

  getPromotion: async (id) => {
    try {
      const response = await api.get(`/promotions/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch promotion' 
      };
    }
  },

  createPromotion: async (promotionData) => {
    try {
      const response = await api.post('/promotions/', promotionData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create promotion' 
      };
    }
  },

  updatePromotion: async (id, promotionData) => {
    try {
      const response = await api.put(`/promotions/${id}/`, promotionData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update promotion' 
      };
    }
  },

  deletePromotion: async (id) => {
    try {
      await api.delete(`/promotions/${id}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete promotion' 
      };
    }
  },

  usePromotion: async (id, bookingId) => {
    try {
      const response = await api.post(`/promotions/${id}/use/`, { booking_id: bookingId });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to use promotion' 
      };
    }
  }
};
