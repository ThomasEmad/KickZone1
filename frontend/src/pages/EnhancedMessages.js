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
    // Refresh the page to show new message
    window.location.reload();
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
      {/* Header Section */}
      <header className="messages-header">
        <div className="header-content">
          <div className="header-info">
            <h1>Messages</h1>
            <p className="header-subtitle">
              Stay connected with players, owners, and administrators
            </p>
          </div>
          
          <div className="header-actions">
            <button 
              className="quick-compose-btn"
              onClick={() => setShowCompose(!showCompose)}
            >
              <span className="btn-icon">✏️</span>
              Compose Message
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="messages-stats">
          <div className="stat-item">
            <div className="stat-number">{stats.totalMessages}</div>
            <div className="stat-label">Total Messages</div>
          </div>
          <div className="stat-item unread">
            <div className="stat-number">{stats.unreadMessages}</div>
            <div className="stat-label">Unread</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.groupsCount}</div>
            <div className="stat-label">Groups</div>
          </div>
        </div>
      </header>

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

      {/* Navigation Tabs */}
      <nav className="messages-nav">
        <button 
          className={`nav-tab ${activeTab === 'conversations' ? 'active' : ''}`}
          onClick={() => setActiveTab('conversations')}
        >
          <span className="tab-icon">💬</span>
          Conversations
        </button>
        <button 
          className={`nav-tab ${activeTab === 'groups' ? 'active' : ''}`}
          onClick={() => setActiveTab('groups')}
        >
          <span className="tab-icon">👥</span>
          Groups
        </button>
        <button 
          className={`nav-tab ${activeTab === 'compose' ? 'active' : ''}`}
          onClick={() => setActiveTab('compose')}
        >
          <span className="tab-icon">✍️</span>
          Compose
        </button>
      </nav>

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