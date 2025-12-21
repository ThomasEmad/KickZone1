import React, { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import EnhancedErrorDisplay from '../common/EnhancedErrorDisplay';
import { validateRequired, validateMessageContent } from '../../utils/validators';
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
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [validationErrors, setValidationErrors] = useState({});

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
    
    // Clear error when user starts typing
    if (error) setError(null);
    
    // Real-time validation
    const fieldError = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
  };

  // Validation functions
  const validateField = (name, value) => {
    switch (name) {
      case 'recipient_id':
        if (!value) {
          return 'Please select a recipient';
        }
        return '';
      case 'content':
        if (!value.trim()) {
          return 'Message content is required';
        }
        if (!validateMessageContent(value)) {
          return 'Message must be between 1 and 1000 characters';
        }
        return '';
      default:
        return '';
    }
  };

  const isFormValid = () => {
    const recipientError = validateField('recipient_id', formData.recipient_id);
    const contentError = validateField('content', formData.content);
    
    return !recipientError && !contentError && formData.recipient_id && formData.content.trim();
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
    setError(null);

    // Final validation check
    if (!isFormValid()) {
      setError({
        type: 'validation',
        message: 'Please fix the validation errors below',
        code: 'FORM_VALIDATION_ERROR',
        details: Object.entries(validationErrors)
          .filter(([field, error]) => error)
          .map(([field, error]) => ({ field, message: error }))
      });
      setSubmitting(false);
      return;
    }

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
        // Parse the error response from backend
        const errorData = parseBackendError(result.error || result);
        setError(errorData);
      }
    } catch (err) {
      // Handle network or unexpected errors
      const errorData = parseNetworkError(err);
      setError(errorData);
    } finally {
      setSubmitting(false);
    }
  };

  // Parse backend API errors
  const parseBackendError = (errorResponse) => {
    if (errorResponse.response && errorResponse.response.data) {
      const data = errorResponse.response.data;
      
      // Handle Django REST framework error format
      if (data.error) {
        return {
          type: getErrorType(data.error.code),
          code: data.error.code,
          message: data.error.message,
          field: data.error.field,
          details: data.error.details || [],
          retry_after: data.error.retry_after
        };
      }
      
      // Handle field validation errors
      if (data.recipient_id || data.content) {
        const fieldErrors = [];
        Object.entries(data).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => {
              fieldErrors.push({ field, message: msg });
            });
          }
        });
        
        return {
          type: 'validation',
          code: 'FIELD_VALIDATION_ERROR',
          message: 'Please fix the following errors:',
          details: fieldErrors
        };
      }
    }
    
    // Fallback for unknown error format
    return {
      type: 'validation',
      code: 'MESSAGE_ERROR',
      message: 'Failed to send message. Please try again.',
      details: [{
        field: 'general',
        message: 'Unable to send message'
      }]
    };
  };

  // Parse network errors
  const parseNetworkError = (error) => {
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      return {
        type: 'network',
        code: 'NETWORK_ERROR',
        message: 'Unable to connect to the server. Please check your internet connection and try again.'
      };
    }
    
    return {
      type: 'network',
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred. Please try again.',
      details: [{
        field: 'general',
        message: error.message || 'Please check your internet connection'
      }]
    };
  };

  // Determine error type based on error code
  const getErrorType = (errorCode) => {
    const errorTypeMap = {
      'VALIDATION_ERROR': 'validation',
      'SECURITY_VIOLATION': 'security',
      'BUSINESS_RULE_VIOLATION': 'business',
      'RATE_LIMIT_EXCEEDED': 'rateLimit',
      'PERMISSION_DENIED': 'permission',
      'AUTHENTICATION_REQUIRED': 'security',
      'RECIPIENT_NOT_FOUND': 'validation',
      'MESSAGE_TOO_LONG': 'validation'
    };
    
    return errorTypeMap[errorCode] || 'validation';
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
      
      {error && (
        <EnhancedErrorDisplay
          error={error}
          type={error.type || 'validation'}
          onDismiss={() => setError(null)}
          retryAction={error.type === 'network' ? () => {
            setError(null);
            setTimeout(() => handleSubmit(new Event('submit')), 100);
          } : null}
        />
      )}
      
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
            className={validationErrors.recipient_id ? 'error recipient-select' : 'recipient-select'}
            required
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
