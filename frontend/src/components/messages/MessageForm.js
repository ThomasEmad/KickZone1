import React, { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components/MessageForm.css';

const MessageForm = ({ onMessageSend }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    recipient_id: '',
    content: ''
  });
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Try to get users from the directory API
        const result = await userService.getUserDirectory({ exclude_self: true });
        if (result.success && result.data.users) {
          setUsers(result.data.users);
          setFilteredUsers(result.data.users);
        } else {
          // Fallback: try the regular users API
          const fallbackResult = await userService.getUsers();
          if (fallbackResult.success) {
            const allUsers = fallbackResult.data.results || fallbackResult.data;
            // Filter out current user
            const otherUsers = allUsers.filter(u => u.id !== user.id);
            setUsers(otherUsers);
            setFilteredUsers(otherUsers);
          } else {
            // Final fallback: empty array with informative message
            setUsers([]);
            setFilteredUsers([]);
            setError('Unable to load users. Please check your connection.');
          }
        }
      } catch (err) {
        console.error('Failed to fetch users:', err);
        // Set empty array but don't show error initially
        setUsers([]);
        setFilteredUsers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user.id]);

  // Filter users based on search query
  useEffect(() => {
    if (!users || users.length === 0) {
      setFilteredUsers([]);
      return;
    }
    
    if (searchQuery.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(u => {
        const username = (u.username || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        const fullName = `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase();
        const searchLower = searchQuery.toLowerCase();
        
        return username.includes(searchLower) ||
               email.includes(searchLower) ||
               fullName.includes(searchLower);
      });
      setFilteredUsers(filtered);
    }
  }, [searchQuery, users]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Get user display name
  const getUserDisplayName = (user) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name} (${user.username})`;
    }
    return user.username;
  };

  // Get user type display
  const getUserTypeDisplay = (userType) => {
    const types = {
      'player': 'Player',
      'owner': 'Pitch Owner',
      'admin': 'Admin'
    };
    return types[userType] || userType;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      let messageData = { ...formData };
      
      // Handle support messages (recipient_id = 'support')
      if (formData.recipient_id === 'support') {
        messageData.recipient_id = null; // Support messages have no specific recipient
      }
      
      const result = await messageService.sendMessage(messageData);
      if (result.success) {
        // Reset form
        setFormData({
          recipient_id: '',
          content: ''
        });
        setSearchQuery('');
        
        if (onMessageSend) {
          onMessageSend(result.data);
        }
      } else {
        setError(result.error || 'Failed to send message');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="message-form">
        <h2>Compose Message</h2>
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="message-form">
      <h2>Compose Message</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="recipient_search">Search Recipients</label>
          <input
            type="text"
            id="recipient_search"
            placeholder="Search by name, username, or email..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="recipient_id">Select Recipient</label>
          <select
            id="recipient_id"
            name="recipient_id"
            value={formData.recipient_id}
            onChange={handleChange}
            required
            className="recipient-select"
          >
            <option value="">Select a recipient</option>
            <option value="support">Support</option>
            {filteredUsers.map(user => (
              <option key={user.id} value={user.id}>
                {getUserDisplayName(user)} - {getUserTypeDisplay(user.user_type)}
              </option>
            ))}
          </select>
          
          {filteredUsers.length === 0 && searchQuery && (
            <div className="no-users">No users found matching "{searchQuery}"</div>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="content">Message</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="5"
            required
          />
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};

export default MessageForm;
