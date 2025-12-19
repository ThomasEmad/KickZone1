// Payment Service API
import api from './api';

export const paymentService = {
  // Process a payment for a booking
  async processPayment(paymentId, paymentData) {
    try {
      const response = await api.post(`/payments/${paymentId}/process/`, paymentData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to process payment',
      };
    }
  },

  // Get payment details
  async getPayment(paymentId) {
    try {
      const response = await api.get(`/payments/${paymentId}/`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch payment details',
      };
    }
  },

  // Get payment methods
  async getPaymentMethods() {
    try {
      const response = await api.get('/payments/methods/');
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch payment methods',
      };
    }
  },

  // Create a payment intent (for Stripe or other payment providers)
  async createPaymentIntent(amount, currency = 'USD') {
    try {
      const response = await api.post('/payments/intent/', {
        amount,
        currency,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create payment intent',
      };
    }
  },

  // Verify payment status
  async verifyPayment(paymentId) {
    try {
      const response = await api.get(`/payments/${paymentId}/verify/`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to verify payment',
      };
    }
  },
};

export default paymentService;