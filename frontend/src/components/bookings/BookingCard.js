import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import '../../styles/components/BookingCard.css';

const BookingCard = ({ booking, onCancel }) => {
  const { user } = useAuth();
  const [isCancelling, setIsCancelling] = useState(false);
  
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      case 'completed':
        return 'status-completed';
      default:
        return '';
    }
  };

  const canCancel = () => {
    return (
      ['pending', 'confirmed'].includes(booking.status) && 
      (user.id === booking.player.id || user.id === booking.pitch.owner.id)
    );
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        const result = await bookingService.cancelBooking(booking.id);
        if (result.success) {
          // Call the onCancel callback to notify parent component
          if (onCancel) {
            onCancel(booking.id);
          }
          // Show success message
          alert('Booking cancelled successfully');
          return true;
        } else {
          // Handle different types of errors
          const errorMessage = result.error || 'Failed to cancel booking';
          if (errorMessage.includes('Cannot cancel') || errorMessage.includes('already cancelled')) {
            alert('This booking has already been cancelled.');
          } else {
            alert(`Error: ${errorMessage}`);
          }
          return false;
        }
      } catch (err) {
        console.error('Cancellation error:', err);
        alert('An unexpected error occurred while cancelling the booking. Please try again.');
        return false;
      }
    }
    return false;
  };

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <h3>{booking.pitch.name}</h3>
        <span className={`booking-status ${getStatusClass(booking.status)}`}>
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </span>
      </div>
      
      <div className="booking-card-details">
        <div className="booking-detail">
          <span className="detail-label">Date:</span>
          <span className="detail-value">{formatDate(booking.date)}</span>
        </div>
        
        <div className="booking-detail">
          <span className="detail-label">Time:</span>
          <span className="detail-value">{booking.start_time} - {booking.end_time}</span>
        </div>
        
        <div className="booking-detail">
          <span className="detail-label">Location:</span>
          <span className="detail-value">{booking.pitch.location}</span>
        </div>
        
        <div className="booking-detail">
          <span className="detail-label">Price:</span>
          <span className="detail-value">{formatPrice(booking.total_price)}</span>
        </div>
      </div>
      
      <div className="booking-card-actions">
        <Link to={`/bookings/${booking.id}`} className="view-details-button">
          View Details
        </Link>
        
        {canCancel() && (
          <button 
            className="cancel-button"
            onClick={handleCancel}
            disabled={isCancelling}
          >
            {isCancelling ? 'Cancelling...' : 'Cancel'}
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
