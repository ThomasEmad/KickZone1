import React, { useState, useRef, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import UserDirectory from './UserDirectory';
import '../../styles/components/EnhancedMessageForm.css';

const EnhancedMessageForm = ({ 
  onMessageSend, 
  defaultRecipient = null,
  mode = 'single' // 'single' for direct messages, 'group' for group messages
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    recipient_id: defaultRecipient?.id || '',
    group_id: '',
    content: ''
  });
  const [selectedRecipient, setSelectedRecipient] = useState(defaultRecipient);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showUserDirectory, setShowUserDirectory] = useState(false);
  const [messageType, setMessageType] = useState('direct'); // 'direct' or 'group'
  const [groupName, setGroupName] = useState('');
  const contentRef = useRef(null);

  // Auto-focus content field when recipient is selected
  useEffect(() => {
    if (selectedRecipient && contentRef.current) {
      contentRef.current.focus();
    }
  }, [selectedRecipient]);

  // Handle recipient selection from UserDirectory
  const handleRecipientSelect = (selectedUser) => {
    if (mode === 'single') {
      setSelectedRecipient(selectedUser);
      setFormData({
        ...formData,
        recipient_id: selectedUser.id,
        group_id: ''
      });
      setMessageType('direct');
      setShowUserDirectory(false); // Close directory for single selection
    } else {
      // For multiple selection, we need to handle the array properly
      if (Array.isArray(selectedUser)) {
        setSelectedRecipients(selectedUser);
        if (selectedUser.length > 0) {
          const recipientIds = selectedUser.map(u => u.id);
          setFormData({
            ...formData,
            recipient_id: recipientIds[0] || '', // For compatibility
            group_id: '' // Will be created as new group
          });
          setMessageType('group');
        }
      } else {
        // Single user in multiple mode - add to existing selection
        const newSelection = [...selectedRecipients, selectedUser];
        setSelectedRecipients(newSelection);
        const recipientIds = newSelection.map(u => u.id);
        setFormData({
          ...formData,
          recipient_id: recipientIds[0] || '', // For compatibility
          group_id: '' // Will be created as new group
        });
        setMessageType('group');
      }
      // Don't close directory in multiple mode - allow more selections
    }
  };

  // Handle group creation
  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      setError('Group name is required');
      return;
    }
    
    if (selectedRecipients.length === 0) {
      setError('Please select at least one recipient');
      return;
    }

    // The group will be created when sending the message
    setShowUserDirectory(false);
  };

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  // Validate form
  const validateForm = () => {
    if (!formData.content.trim()) {
      setError('Message content is required');
      return false;
    }

    if (messageType === 'direct' && !selectedRecipient) {
      setError('Please select a recipient');
      return false;
    }

    if (messageType === 'group' && selectedRecipients.length === 0) {
      setError('Please select at least one recipient for group message');
      return false;
    }

    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let messageData = {
        content: formData.content.trim()
      };

      if (messageType === 'group' && selectedRecipients.length > 0) {
        // For group messages, send recipient_ids array and group_name
        const recipientIds = selectedRecipients.map(u => u.id);
        messageData.recipient_ids = recipientIds;
        messageData.group_name = groupName || `Group with ${selectedRecipients[0].username}`;
      } else {
        // Direct message
        messageData.recipient_id = selectedRecipient.id;
      }

      const result = await messageService.sendMessage(messageData);
      
      if (result.success) {
        // Reset form
        setFormData({
          recipient_id: '',
          group_id: '',
          content: ''
        });
        setSelectedRecipient(null);
        setSelectedRecipients([]);
        setGroupName('');
        setMessageType('direct');
        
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

  // Get selected recipient display
  const getSelectedRecipientDisplay = () => {
    if (messageType === 'direct' && selectedRecipient) {
      return (
        <div className="selected-recipient">
          <span className="recipient-name">
            {selectedRecipient.first_name 
              ? `${selectedRecipient.first_name} ${selectedRecipient.last_name} (${selectedRecipient.username})`
              : selectedRecipient.username
            }
          </span>
          <span className="recipient-type">{selectedRecipient.user_type}</span>
          {selectedRecipient.is_online && (
            <span className="online-indicator" title="Online"></span>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectedRecipient(null);
              setFormData({ ...formData, recipient_id: '' });
            }}
            className="remove-recipient"
          >
            ×
          </button>
        </div>
      );
    }

    if (messageType === 'group' && selectedRecipients.length > 0) {
      return (
        <div className="selected-recipients">
          <div className="recipients-header">
            <span className="recipients-count">
              {selectedRecipients.length} recipient{selectedRecipients.length !== 1 ? 's' : ''}
            </span>
            {groupName && <span className="group-name">Group: {groupName}</span>}
          </div>
          <div className="recipients-list">
            {selectedRecipients.map(recipient => (
              <div key={recipient.id} className="recipient-tag">
                <span className="recipient-name">
                  {recipient.first_name 
                    ? `${recipient.first_name} ${recipient.last_name}`
                    : recipient.username
                  }
                </span>
                {recipient.is_online && (
                  <span className="online-indicator" title="Online"></span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const updated = selectedRecipients.filter(r => r.id !== recipient.id);
                    setSelectedRecipients(updated);
                    handleRecipientSelect(updated);
                  }}
                  className="remove-recipient"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="enhanced-message-form">
      <h3>Compose Message</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        {/* Message Type Selection */}
        <div className="form-group">
          <label>Message Type</label>
          <div className="message-type-selector">
            <label className={`type-option ${messageType === 'direct' ? 'active' : ''}`}>
              <input
                type="radio"
                name="messageType"
                value="direct"
                checked={messageType === 'direct'}
                onChange={(e) => {
                  setMessageType(e.target.value);
                  setSelectedRecipients([]);
                  setGroupName('');
                }}
              />
              <span>Direct Message</span>
            </label>
            <label className={`type-option ${messageType === 'group' ? 'active' : ''}`}>
              <input
                type="radio"
                name="messageType"
                value="group"
                checked={messageType === 'group'}
                onChange={(e) => {
                  setMessageType(e.target.value);
                  setSelectedRecipient(null);
                  setFormData({ ...formData, recipient_id: '' });
                }}
              />
              <span>Group Message</span>
            </label>
          </div>
        </div>

        {/* Recipient Selection */}
        <div className="form-group">
          <label>Recipients</label>
          
          {getSelectedRecipientDisplay()}
          
          {!selectedRecipient && selectedRecipients.length === 0 && (
            <div className="recipient-selector">
              <button
                type="button"
                onClick={() => setShowUserDirectory(!showUserDirectory)}
                className="select-recipients-btn"
              >
                {messageType === 'direct' ? 'Select Recipient' : 'Select Recipients'}
              </button>
            </div>
          )}
          
          {messageType === 'group' && !groupName && selectedRecipients.length > 0 && (
            <div className="group-name-input">
              <input
                type="text"
                placeholder="Enter group name (optional)"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="group-name-field"
              />
            </div>
          )}
          
          {showUserDirectory && (
            <div className="user-directory-modal">
              <UserDirectory
                onUserSelect={handleRecipientSelect}
                selectedUsers={messageType === 'direct' ? selectedRecipient : selectedRecipients}
                mode={messageType === 'direct' ? 'single' : 'multiple'}
                showOnlineOnly={false}
                excludeCurrentUser={true}
              />
              <button
                type="button"
                onClick={() => setShowUserDirectory(false)}
                className="close-directory-btn"
              >
                {messageType === 'group' ? 'Done Selecting' : 'Cancel'}
              </button>
              {messageType === 'group' && selectedRecipients.length > 0 && (
                <button
                  type="button"
                  onClick={handleCreateGroup}
                  className="create-group-btn"
                >
                  Create Group
                </button>
              )}
            </div>
          )}
        </div>
        
        {/* Message Content */}
        <div className="form-group">
          <label htmlFor="content">Message</label>
          <textarea
            ref={contentRef}
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="5"
            placeholder="Type your message here..."
            required
            disabled={!selectedRecipient && selectedRecipients.length === 0}
            className="message-textarea"
          />
          <div className="character-count">
            {formData.content.length} characters
          </div>
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={
            submitting || 
            (!selectedRecipient && selectedRecipients.length === 0) ||
            !formData.content.trim()
          }
        >
          {submitting ? 'Sending...' : `Send ${messageType === 'group' ? 'Group ' : ''}Message`}
        </button>
      </form>
    </div>
  );
};

export default EnhancedMessageForm;