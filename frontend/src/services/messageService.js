import api from './api';

export const messageService = {
  getMessages: async (params = {}) => {
    try {
      const response = await api.get('/messages/', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch messages' 
      };
    }
  },

  getMessage: async (id) => {
    try {
      const response = await api.get(`/messages/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch message' 
      };
    }
  },

  sendMessage: async (messageData) => {
    try {
      // Handle group messaging - check if we need to create a group and send
      if (messageData.recipient_ids && messageData.recipient_ids.length > 0) {
        // This is a group message - format for group creation + message sending
        const groupMessageData = {
          create_group_and_send: true,
          content: messageData.content,
          recipient_ids: messageData.recipient_ids.map(id => parseInt(id)), // Ensure IDs are integers
          group_name: messageData.group_name || `Group with ${messageData.recipient_ids.length} members`
        };
        
        console.log('Sending group message:', groupMessageData);
        const response = await api.post('/messages/', groupMessageData);
        return { success: true, data: response.data };
      } else if (messageData.recipient_id) {
        // Regular direct message or support message
        const directMessageData = {
          content: messageData.content,
          recipient_id: messageData.recipient_id === 'support' ? 'support' : parseInt(messageData.recipient_id)
        };
        
        console.log('Sending direct message:', directMessageData);
        const response = await api.post('/messages/', directMessageData);
        return { success: true, data: response.data };
      } else {
        return { 
          success: false, 
          error: 'Message must have either recipient_id or recipient_ids' 
        };
      }
    } catch (error) {
      console.error('Message send error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || error.response?.data?.detail || 'Failed to send message' 
      };
    }
  },

  createGroup: async (groupData) => {
    try {
      const response = await api.post('/message-groups/', groupData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to create group' 
      };
    }
  },

  getGroups: async () => {
    try {
      const response = await api.get('/message-groups/');
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch groups' 
      };
    }
  },

  getGroup: async (id) => {
    try {
      const response = await api.get(`/message-groups/${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch group' 
      };
    }
  },

  addGroupMember: async (groupId, userId) => {
    try {
      const response = await api.post(`/message-groups/${groupId}/add_member/`, { user_id: userId });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to add member' 
      };
    }
  },

  removeGroupMember: async (groupId, userId) => {
    try {
      const response = await api.post(`/message-groups/${groupId}/remove_member/`, { user_id: userId });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to remove member' 
      };
    }
  },

  getGroupConversations: async (groupId) => {
    try {
      const response = await api.get(`/message-groups/${groupId}/conversations/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to fetch group conversations' 
      };
    }
  },

  markAsRead: async (id) => {
    try {
      const response = await api.post(`/messages/${id}/mark_as_read/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to mark message as read' 
      };
    }
  }
};
