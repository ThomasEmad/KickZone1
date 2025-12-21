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
      console.log('Cancellation API response:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Cancellation API error:', error);
      
      // Handle different error scenarios
      let errorMessage = 'Failed to cancel booking';
      
      if (error.response) {
        // Server responded with error status
        if (error.response.status === 400) {
          errorMessage = error.response.data?.error || 'Cannot cancel this booking';
        } else if (error.response.status === 403) {
          errorMessage = 'You do not have permission to cancel this booking';
        } else if (error.response.status === 404) {
          errorMessage = 'Booking not found';
        } else {
          errorMessage = error.response.data?.error || `Server error: ${error.response.status}`;
        }
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection and try again.';
      } else {
        // Other error
        errorMessage = error.message || 'An unexpected error occurred';
      }
      
      return { 
        success: false, 
        error: errorMessage
      };
    }
  }
};
