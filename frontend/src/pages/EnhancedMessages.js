import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePresence } from '../hooks/usePresence';
import EnhancedMessageList from '../components/messages/EnhancedMessageList';
import EnhancedMessageForm from '../components/messages/EnhancedMessageForm';
import { messageService } from '../services/messageService';
import '../styles/pages/EnhancedMessages.css';

const EnhancedMessages = () => {
  const { user } = useAuth();
  const { updatePresence } = usePresence();
  const [activeTab, setActiveTab] = useState('conversations');
  const [showCompose, setShowCompose] = useState(false);
  const [composeMode, setComposeMode] = useState('single'); // 'single' for direct, 'group' for group messages
  const [recentRecipients, setRecentRecipients] = useState([]);
  const [stats, setStats] = useState({
    totalMessages: 0,
    unreadMessages: 0,
    groupsCount: 0
  });
  const [loading, setLoading] = useState(true);

  // Initialize presence and load data
  useEffect(() => {
    updatePresence('online');
    
    const loadInitialData = async () => {
      try {
        // Load recent recipients and stats
        const [messagesResult, groupsResult] = await Promise.all([
          messageService.getMessages({ limit: 10 }),
          messageService.getGroups()
        ]);

        if (messagesResult.success) {
          const messages = messagesResult.data.results || messagesResult.data;
          
          // Extract recent recipients
          const recipients = messages
            .filter(msg => msg.recipient && msg.sender.id !== user.id)
            .map(msg => msg.sender)
            .filter((recipient, index, arr) => 
              arr.findIndex(r => r.id === recipient.id) === index
            )
            .slice(0, 5);
          
          setRecentRecipients(recipients);
          
          // Calculate stats
          const unreadCount = messages.filter(msg => 
            msg.recipient?.id === user.id && !msg.is_read
          ).length;
          
          setStats({
            totalMessages: messages.length,
            unreadMessages: unreadCount,
            groupsCount: groupsResult.success ? (groupsResult.data.results || groupsResult.data).length : 0
          });
        }
      } catch (error) {
        console.error('Failed to load initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [user, updatePresence]);

  // Handle message sent callback
  const handleMessageSent = (message) => {
    console.log('Message sent:', message);
    setShowCompose(false);
    setComposeMode('single');
    
    // Show success notification
    if (message && message.content) {
      // Use NotificationContext if available, otherwise show alert
      try {
        // Try to use a global notification system if it exists
        if (window.showNotification) {
          window.showNotification('Message sent successfully!', 'success');
        } else {
          // Fallback: temporary success message
          const successMsg = document.createElement('div');
          successMsg.textContent = 'Message sent successfully!';
          successMsg.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 9999;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease-out;
          `;
          document.body.appendChild(successMsg);
          setTimeout(() => {
            successMsg.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => document.body.removeChild(successMsg), 300);
          }, 3000);
        }
      } catch (error) {
        console.log('Notification system not available');
      }
    }
    
    // Refresh messages list by reloading component data
    setLoading(true);
    const refreshMessages = async () => {
      try {
        const [messagesResult, groupsResult] = await Promise.all([
          messageService.getMessages({ limit: 10 }),
          messageService.getGroups()
        ]);

        if (messagesResult.success) {
          const messages = messagesResult.data.results || messagesResult.data;
          
          // Update recent recipients
          const recipients = messages
            .filter(msg => msg.recipient && msg.sender.id !== user.id)
            .map(msg => msg.sender)
            .filter((recipient, index, arr) => 
              arr.findIndex(r => r.id === recipient.id) === index
            )
            .slice(0, 5);
          
          setRecentRecipients(recipients);
          
          // Update stats
          const unreadCount = messages.filter(msg => 
            msg.recipient?.id === user.id && !msg.is_read
          ).length;
          
          setStats({
            totalMessages: messages.length,
            unreadMessages: unreadCount,
            groupsCount: groupsResult.success ? (groupsResult.data.results || groupsResult.data).length : 0
          });
        }
      } catch (error) {
        console.error('Failed to refresh messages:', error);
      } finally {
        setLoading(false);
      }
    };
    
    refreshMessages();
  };

  // Open compose for direct message
  const openDirectCompose = () => {
    setComposeMode('single');
    setShowCompose(true);
  };

  // Open compose for group message
  const openGroupCompose = () => {
    setComposeMode('group');
    setShowCompose(true);
  };

  if (loading) {
    return (
      <div className="messages-loading">
        <div className="loading-spinner"></div>
        <p>Loading your messages...</p>
      </div>
    );
  }

  return (
    <div className="enhanced-messages-page">

      {/* Compose Panel */}
      {showCompose && (
        <div className="compose-panel">
          <div className="panel-header">
            <h3>Compose Message</h3>
            <button 
              className="close-panel"
              onClick={() => setShowCompose(false)}
            >
              ×
            </button>
          </div>
          
          <div className="compose-content">
            <EnhancedMessageForm
              mode={composeMode}
              onMessageSend={handleMessageSent}
            />
          </div>
        </div>
      )}

      {/* Recent Recipients (when not composing) */}
      {!showCompose && recentRecipients.length > 0 && (
        <div className="recent-recipients">
          <h3>Recent Contacts</h3>
          <div className="recipients-grid">
            {recentRecipients.map(recipient => (
              <button
                key={recipient.id}
                className="recipient-card"
                onClick={() => {
                  setComposeMode('single');
                  setShowCompose(true);
                }}
              >
                <div className="recipient-avatar">
                  {recipient.first_name?.[0] || recipient.username[0]}
                </div>
                <div className="recipient-name">
                  {recipient.first_name 
                    ? `${recipient.first_name} ${recipient.last_name}`
                    : recipient.username
                  }
                </div>
                <div className="recipient-type">{recipient.user_type}</div>
                {recipient.is_online && (
                  <div className="online-indicator"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}



      {/* Main Content */}
      <main className="messages-main">
        {activeTab === 'conversations' && (
          <div className="tab-content">
            <EnhancedMessageList />
          </div>
        )}
        
        {activeTab === 'groups' && (
          <div className="tab-content">
            <div className="groups-welcome">
              <h2>Group Messages</h2>
              <p>Manage your group conversations and collaborate with multiple users at once.</p>
              <button 
                className="create-group-btn"
                onClick={() => {
                  setActiveTab('compose');
                  setComposeMode('group');
                  setShowCompose(true);
                }}
              >
                Create New Group
              </button>
            </div>
          </div>
        )}
        
        {activeTab === 'compose' && (
          <div className="tab-content">
            <div className="compose-welcome">
              <h2>Compose New Message</h2>
              <p>Send a direct message or create a group conversation.</p>
              <div className="compose-options">
                <button 
                  className="option-btn direct"
                  onClick={openDirectCompose}
                >
                  <span className="option-icon">👤</span>
                  <div className="option-content">
                    <h3>Direct Message</h3>
                    <p>Send a message to a specific user</p>
                  </div>
                </button>
                
                <button 
                  className="option-btn group"
                  onClick={openGroupCompose}
                >
                  <span className="option-icon">👥</span>
                  <div className="option-content">
                    <h3>Group Message</h3>
                    <p>Create a group conversation</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Button (Mobile) */}
      <button 
        className="fab"
        onClick={() => setShowCompose(true)}
        aria-label="Compose message"
      >
        <span className="fab-icon">✏️</span>
      </button>
    </div>
  );
};

export default EnhancedMessages;