import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../common/Loading';
import PaymentForm from './PaymentForm';
import '../../styles/components/BookingDetail.css';

const BookingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const result = await bookingService.getBooking(id);
        if (result.success) {
          setBooking(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch booking details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const handlePaymentSuccess = () => {
    // Refresh booking details
    const fetchBooking = async () => {
      try {
        const result = await bookingService.getBooking(id);
        if (result.success) {
          setBooking(result.data);
        }
      } catch (err) {
        console.error('Failed to refresh booking details:', err);
      }
    };

    fetchBooking();
    setShowPaymentForm(false);
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        const result = await bookingService.cancelBooking(id);
        if (result.success) {
          // Refresh booking details
          const fetchBooking = async () => {
            try {
              const result = await bookingService.getBooking(id);
              if (result.success) {
                setBooking(result.data);
              }
            } catch (err) {
              console.error('Failed to refresh booking details:', err);
            }
          };

          fetchBooking();
          alert('Booking cancelled successfully');
        } else {
          alert(result.error || 'Failed to cancel booking');
        }
      } catch (err) {
        alert('An error occurred while cancelling the booking');
      }
    }
  };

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
      booking && 
      booking.status === 'confirmed' && 
      (user.id === booking.player.id || user.id === booking.pitch.owner.id)
    );
  };

  const canPay = () => {
    return (
      booking && 
      booking.status === 'pending' && 
      user.id === booking.player.id &&
      booking.payment && booking.payment.status === 'pending'
    );
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!booking) {
    return <div className="error-message">Booking not found</div>;
  }

  return (
    <div className="booking-detail">
      <div className="booking-detail-header">
        <h1>Booking Details</h1>
        <span className={`booking-status ${getStatusClass(booking.status)}`}>
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </span>
      </div>
      
      <div className="booking-detail-content">
        <div className="booking-detail-section">
          <h2>Pitch Information</h2>
          <div className="booking-detail-item">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{booking.pitch.name}</span>
          </div>
          <div className="booking-detail-item">
            <span className="detail-label">Location:</span>
            <span className="detail-value">{booking.pitch.location}</span>
          </div>
          <div className="booking-detail-item">
            <span className="detail-label">Surface Type:</span>
            <span className="detail-value">{booking.pitch.surface_type}</span>
          </div>
        </div>
        
        <div className="booking-detail-section">
          <h2>Booking Information</h2>
          <div className="booking-detail-item">
            <span className="detail-label">Date:</span>
            <span className="detail-value">{formatDate(booking.date)}</span>
          </div>
          <div className="booking-detail-item">
            <span className="detail-label">Time:</span>
            <span className="detail-value">{booking.start_time} - {booking.end_time}</span>
          </div>
          <div className="booking-detail-item">
            <span className="detail-label">Player:</span>
            <span className="detail-value">
              {booking.player.first_name} {booking.player.last_name}
            </span>
          </div>
          <div className="booking-detail-item">
            <span className="detail-label">Total Price:</span>
            <span className="detail-value">{formatPrice(booking.total_price)}</span>
          </div>
        </div>
        
        {booking.payment && (
          <div className="booking-detail-section">
            <h2>Payment Information</h2>
            <div className="booking-detail-item">
              <span className="detail-label">Amount:</span>
              <span className="detail-value">{formatPrice(booking.payment.amount)}</span>
            </div>
            <div className="booking-detail-item">
              <span className="detail-label">Status:</span>
              <span className="detail-value">{booking.payment.status}</span>
            </div>
            {booking.payment.payment_method && (
              <div className="booking-detail-item">
                <span className="detail-label">Payment Method:</span>
                <span className="detail-value">{booking.payment.payment_method}</span>
              </div>
            )}
            {booking.payment.transaction_id && (
              <div className="booking-detail-item">
                <span className="detail-label">Transaction ID:</span>
                <span className="detail-value">{booking.payment.transaction_id}</span>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="booking-detail-actions">
        {canPay() && (
          <button 
            className="pay-button"
            onClick={() => setShowPaymentForm(true)}
          >
            Pay Now
          </button>
        )}
        
        {canCancel() && (
          <button 
            className="cancel-button"
            onClick={handleCancel}
          >
            Cancel Booking
          </button>
        )}
        
        <button 
          className="back-button"
          onClick={() => navigate('/bookings')}
        >
          Back to Bookings
        </button>
      </div>
      
      {showPaymentForm && (
        <div className="modal">
          <div className="modal-content">
            <span 
              className="close-button"
              onClick={() => setShowPaymentForm(false)}
            >
              &times;
            </span>
            <PaymentForm 
              bookingId={booking.id}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetail;
