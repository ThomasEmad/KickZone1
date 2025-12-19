import React, { useState, useEffect } from 'react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import MessageCard from './MessageCard';
import MessageForm from './MessageForm';
import Loading from '../common/Loading';
import '../../styles/components/MessageList.css';

const MessageList = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showComposeForm, setShowComposeForm] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let params = {};
        
        if (filter === 'sent') {
          params.sender = user.id;
        } else if (filter === 'received') {
          params.recipient = user.id;
        } else if (filter === 'unread') {
          params.recipient = user.id;
          params.is_read = false;
        }
        
        const result = await messageService.getMessages(params);
        
        if (result.success) {
          setMessages(result.data.results || result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch messages. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [filter, user.id]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const handleSendMessage = (message) => {
    setMessages([message, ...messages]);
    setShowComposeForm(false);
  };

  const handleMarkAsRead = (messageId) => {
    // Update the message in the state
    setMessages(messages.map(msg => 
      msg.id === messageId ? { ...msg, is_read: true } : msg
    ));
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="message-list">
      <div className="message-list-header">
        <h1>Messages</h1>
        
        <div className="message-actions">
          <button 
            className="compose-button"
            onClick={() => setShowComposeForm(true)}
          >
            Compose
          </button>
        </div>
        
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
      </div>
      
      {messages.length === 0 ? (
        <div className="no-messages">
          <p>No messages found.</p>
        </div>
      ) : (
        <div className="message-cards">
          {messages.map(message => (
            <MessageCard 
              key={message.id} 
              message={message} 
              onMarkAsRead={handleMarkAsRead}
            />
          ))}
        </div>
      )}
      
      {showComposeForm && (
        <div className="modal">
          <div className="modal-content">
            <span 
              className="close-button"
              onClick={() => setShowComposeForm(false)}
            >
              &times;
            </span>
            <MessageForm onMessageSend={handleSendMessage} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;
