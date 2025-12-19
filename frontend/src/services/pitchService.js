import api from './api';

export const pitchService = {
  getPitches: async (params = {}) => {
    try {
      const response = await api.get('/pitches/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch pitches' 
      };
    }
  },

  getPitch: async (id) => {
    try {
      const response = await api.get(`/pitches/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch pitch' 
      };
    }
  },

  getNearbyPitches: async (latitude, longitude, radius = 10) => {
    try {
      const response = await api.get('/pitches/nearby/', { 
        params: { latitude, longitude, radius } 
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch nearby pitches' 
      };
    }
  },

  getPitchAvailability: async (id, date) => {
    try {
      const response = await api.get(`/pitches/${id}/availability/`, { 
        params: { date } 
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch pitch availability' 
      };
    }
  },

  createPitch: async (pitchData) => {
    try {
      const formData = new FormData();
      Object.keys(pitchData).forEach(key => {
        if (pitchData[key] !== null && pitchData[key] !== undefined) {
          formData.append(key, pitchData[key]);
        }
      });
      
      const response = await api.post('/pitches/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create pitch' 
      };
    }
  },

  updatePitch: async (id, pitchData) => {
    try {
      const formData = new FormData();
      Object.keys(pitchData).forEach(key => {
        if (pitchData[key] !== null && pitchData[key] !== undefined) {
          formData.append(key, pitchData[key]);
        }
      });
      
      const response = await api.put(`/pitches/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update pitch' 
      };
    }
  },

  deletePitch: async (id) => {
    try {
      await api.delete(`/pitches/${id}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete pitch' 
      };
    }
  }
};
