import React from 'react';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components/MessageCard.css';

const MessageCard = ({ message, onMarkAsRead }) => {
  const { user } = useAuth();
  
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const isReceived = () => {
    return message.recipient && message.recipient.id === user.id;
  };

  const isUnread = () => {
    return isReceived() && !message.is_read;
  };

  const handleMarkAsRead = async () => {
    if (isUnread()) {
      try {
        const result = await messageService.markAsRead(message.id);
        if (result.success && onMarkAsRead) {
          onMarkAsRead(message.id);
        }
      } catch (err) {
        console.error('Failed to mark message as read:', err);
      }
    }
  };

  return (
    <div className={`message-card ${isUnread() ? 'unread' : ''}`} onClick={handleMarkAsRead}>
      <div className="message-header">
        <div className="message-sender">
          {isReceived() ? (
            <span>From: {message.sender.first_name} {message.sender.last_name}</span>
          ) : (
            <span>To: {message.recipient ? 
              `${message.recipient.first_name} ${message.recipient.last_name}` : 
              'Support'
            }</span>
          )}
        </div>
        <div className="message-date">
          {formatDate(message.created_at)}
        </div>
      </div>
      
      <div className="message-content">
        {message.content}
      </div>
      
      {isUnread() && (
        <div className="unread-indicator">
          Unread
        </div>
      )}
    </div>
  );
};

export default MessageCard;
