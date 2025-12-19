import api from './api';

export const tournamentService = {
  getTournaments: async (params = {}) => {
    try {
      const response = await api.get('/tournaments/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch tournaments' 
      };
    }
  },

  getTournament: async (id) => {
    try {
      const response = await api.get(`/tournaments/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch tournament' 
      };
    }
  },

  createTournament: async (tournamentData) => {
    try {
      const response = await api.post('/tournaments/', tournamentData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create tournament' 
      };
    }
  },

  updateTournament: async (id, tournamentData) => {
    try {
      const response = await api.put(`/tournaments/${id}/`, tournamentData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update tournament' 
      };
    }
  },

  deleteTournament: async (id) => {
    try {
      await api.delete(`/tournaments/${id}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to delete tournament' 
      };
    }
  },

  registerTeam: async (id, teamData) => {
    try {
      const response = await api.post(`/tournaments/${id}/register_team/`, teamData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to register team' 
      };
    }
  }
};
