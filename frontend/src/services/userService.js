import api from './api';

export const userService = {
  getUsers: async (params = {}) => {
    try {
      const response = await api.get('/users/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch users' 
      };
    }
  },

  getUser: async (id) => {
    try {
      const response = await api.get(`/users/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch user' 
      };
    }
  },

  updateUser: async (id, userData) => {
    try {
      const response = await api.put(`/users/${id}/`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update user' 
      };
    }
  },

  deleteUser: async (id) => {
    try {
      await api.delete(`/users/${id}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete user' 
      };
    }
  },

  getUserDirectory: async (params = {}) => {
    try {
      const response = await api.get('/users/directory/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch user directory' 
      };
    }
  },

  getOnlineUsers: async () => {
    try {
      const response = await api.get('/users/online_users/');
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch online users' 
      };
    }
  },

  updatePresence: async (status) => {
    try {
      const response = await api.post('/users/update_presence/', { status });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update presence' 
      };
    }
  }
};
