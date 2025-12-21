import api from './api';

export const authService = {
  login: async (username, password) => {
    try {
      const response = await api.post('/users/login/', { username, password });
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      };
    }
  },

  register: async (userData) => {
    console.log('📡 authService.register called with:', userData);
    try {
      console.log('📡 Making API call to /users/register/');
      const response = await api.post('/users/register/', userData);
      console.log('📡 API Response:', response);
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      console.log('📡 API Error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed' 
      };
    }
  },

  logout: async () => {
    try {
      await api.post('/users/logout/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  updateProfile: async (userData) => {
    try {
      console.log('Calling API endpoint: PUT /users/profile/');
      console.log('Data being sent:', userData);
      
      // Log all FormData entries for debugging
      if (userData instanceof FormData) {
        console.log('FormData entries:');
        for (let [key, value] of userData.entries()) {
          console.log(`${key}: ${value}`);
        }
      }
      
      const response = await api.put('/users/profile/', userData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('API Response:', response.data);
      const { user } = response.data;
      localStorage.setItem('user', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      
      // Enhanced error handling
      let errorMessage = 'Failed to update profile';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.details) {
        // Handle validation errors
        const details = error.response.data.details;
        if (details.Skill_Level) {
          errorMessage = `Skill Level Error: ${details.Skill_Level.join(', ')}`;
        } else {
          errorMessage = `Validation Error: ${JSON.stringify(details)}`;
        }
      } else if (error.response?.status === 400) {
        errorMessage = 'Invalid data provided. Please check your inputs.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Authentication required. Please log in again.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      return { 
        success: false, 
        error: errorMessage
      };
    }
  },

  getProfile: async () => {
    try {
      const response = await api.get('/users/profile/');
      return { success: true, user: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch profile' 
      };
    }
  }
};
