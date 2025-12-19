import api from './api';

export const bookingService = {
  getBookings: async (params = {}) => {
    try {
      const response = await api.get('/bookings/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch bookings' 
      };
    }
  },

  getBooking: async (id) => {
    try {
      const response = await api.get(`/bookings/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch booking' 
      };
    }
  },

  createBooking: async (bookingData) => {
    try {
      const response = await api.post('/bookings/', bookingData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create booking' 
      };
    }
  },

  confirmBooking: async (id) => {
    try {
      const response = await api.post(`/bookings/${id}/confirm/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to confirm booking' 
      };
    }
  },

  cancelBooking: async (id) => {
    try {
      const response = await api.post(`/bookings/${id}/cancel/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to cancel booking' 
      };
    }
  }
};
