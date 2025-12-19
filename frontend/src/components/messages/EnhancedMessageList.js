import React, { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { usePresence } from '../../hooks/usePresence';
import MessageCard from './MessageCard';
import EnhancedMessageForm from './EnhancedMessageForm';
import Loading from '../common/Loading';
import '../../styles/components/EnhancedMessageList.css';

const EnhancedMessageList = () => {
  const { user } = useAuth();
  const { updatePresence } = usePresence();
  const [messages, setMessages] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('messages'); // 'messages' or 'groups'
  const [showComposeForm, setShowComposeForm] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  // Fetch messages and groups
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const [messagesResult, groupsResult] = await Promise.all([
          messageService.getMessages(),
          view === 'groups' ? messageService.getGroups() : Promise.resolve({ success: true, data: [] })
        ]);
        
        if (messagesResult.success) {
          setMessages(messagesResult.data.results || messagesResult.data);
        } else {
          setError(messagesResult.error);
        }

        if (groupsResult.success) {
          setGroups(groupsResult.data.results || groupsResult.data);
        }
      } catch (err) {
        setError('Failed to fetch data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [view]);

  // Update presence on mount
  useEffect(() => {
    updatePresence('online');
  }, [updatePresence]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const handleViewChange = (newView) => {
    setView(newView);
    setSelectedGroup(null);
  };

  const handleSendMessage = (message) => {
    setMessages([message, ...messages]);
    setShowComposeForm(false);
    setSelectedGroup(null);
  };

  const handleSendGroupMessage = async (messageData) => {
    try {
      // Create group if it doesn't exist
      let groupId = messageData.group_id;
      
      if (!groupId && messageData.recipient_ids && messageData.recipient_ids.length > 0) {
        const groupResult = await messageService.createGroup({
          name: messageData.group_name || 'New Group',
          member_ids: messageData.recipient_ids,
          is_private: true
        });
        
        if (groupResult.success) {
          groupId = groupResult.data.id;
          setGroups([groupResult.data, ...groups]);
        } else {
          setError(groupResult.error);
          return;
        }
      }

      // Send message to group
      const result = await messageService.sendMessage({
        ...messageData,
        group_id: groupId
      });
      
      if (result.success) {
        setMessages([result.data, ...messages]);
        setShowComposeForm(false);
        setSelectedGroup(null);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to send group message');
    }
  };

  const handleMarkAsRead = (messageId) => {
    setMessages(messages.map(msg => 
      msg.id === messageId ? { ...msg, is_read: true } : msg
    ));
  };

  const handleGroupSelect = async (groupId) => {
    setSelectedGroup(groupId);
    
    // Fetch group conversations
    try {
      const result = await messageService.getGroupConversations(groupId);
      if (result.success) {
        setMessages(result.data);
      }
    } catch (err) {
      setError('Failed to fetch group conversations');
    }
  };

  const handleGroupLeave = async (groupId) => {
    try {
      const result = await messageService.removeGroupMember(groupId, user.id);
      if (result.success) {
        setGroups(groups.filter(g => g.id !== groupId));
        if (selectedGroup === groupId) {
          setSelectedGroup(null);
          setView('messages');
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to leave group');
    }
  };

  // Filter messages based on current filter
  const filteredMessages = messages.filter(message => {
    switch (filter) {
      case 'sent':
        return message.sender.id === user.id;
      case 'received':
        return message.recipient?.id === user.id || message.group;
      case 'unread':
        return message.recipient?.id === user.id && !message.is_read;
      case 'groups':
        return message.group;
      default:
        return true;
    }
  });

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button onClick={() => window.location.reload()} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="enhanced-message-list">
      <div className="message-list-header">
        <h1>Messages</h1>
        
        <div className="view-selector">
          <button 
            className={`view-button ${view === 'messages' ? 'active' : ''}`}
            onClick={() => handleViewChange('messages')}
          >
            Direct Messages
          </button>
          <button 
            className={`view-button ${view === 'groups' ? 'active' : ''}`}
            onClick={() => handleViewChange('groups')}
          >
            Group Messages ({groups.length})
          </button>
        </div>
        
        <div className="message-actions">
          <button 
            className="compose-button"
            onClick={() => setShowComposeForm(true)}
          >
            New Message
          </button>
        </div>
        
        {view === 'messages' && (
          <div className="message-filters">
            <button 
              className={`filter-button ${filter === 'all' ? 'active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              All
            </button>
            <button 
              className={`filter-button ${filter === 'sent' ? 'active' : ''}`}
              onClick={() => handleFilterChange('sent')}
            >
              Sent
            </button>
            <button 
              className={`filter-button ${filter === 'received' ? 'active' : ''}`}
              onClick={() => handleFilterChange('received')}
            >
              Received
            </button>
            <button 
              className={`filter-button ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => handleFilterChange('unread')}
            >
              Unread
            </button>
          </div>
        )}
      </div>

      {view === 'groups' && (
        <div className="groups-section">
          <div className="groups-list">
            <h3>Your Groups</h3>
            {groups.length === 0 ? (
              <div className="no-groups">
                <p>No group conversations yet.</p>
                <button 
                  className="create-first-group"
                  onClick={() => setShowComposeForm(true)}
                >
                  Create First Group
                </button>
              </div>
            ) : (
              groups.map(group => (
                <div 
                  key={group.id}
                  className={`group-item ${selectedGroup === group.id ? 'selected' : ''}`}
                  onClick={() => handleGroupSelect(group.id)}
                >
                  <div className="group-info">
                    <h4>{group.name}</h4>
                    <span className="member-count">
                      {group.member_count} members
                    </span>
                    {group.description && (
                      <p className="group-description">{group.description}</p>
                    )}
                  </div>
                  <button 
                    className="leave-group-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGroupLeave(group.id);
                    }}
                  >
                    Leave
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      
      <div className="messages-section">
        {selectedGroup && (
          <div className="conversation-header">
            <h3>
              {groups.find(g => g.id === selectedGroup)?.name || 'Group Conversation'}
            </h3>
            <button 
              className="back-to-groups"
              onClick={() => {
                setSelectedGroup(null);
                setView('groups');
              }}
            >
              ← Back to Groups
            </button>
          </div>
        )}

        {filteredMessages.length === 0 ? (
          <div className="no-messages">
            <p>No messages found.</p>
            <button 
              className="send-first-message"
              onClick={() => setShowComposeForm(true)}
            >
              Send First Message
            </button>
          </div>
        ) : (
          <div className="message-cards">
            {filteredMessages.map(message => (
              <MessageCard 
                key={message.id} 
                message={message} 
                onMarkAsRead={handleMarkAsRead}
              />
            ))}
          </div>
        )}
      </div>
      
      {showComposeForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button 
              className="close-button"
              onClick={() => setShowComposeForm(false)}
            >
              ×
            </button>
            <EnhancedMessageForm 
              onMessageSend={handleSendMessage}
              mode="single"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedMessageList;