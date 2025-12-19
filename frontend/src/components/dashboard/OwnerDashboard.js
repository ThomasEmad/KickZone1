import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { pitchService } from '../../services/pitchService';
import Loading from '../common/Loading';
import '../../styles/components/Dashboard.css';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [pendingBookings, setPendingBookings] = useState([]);
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch pending bookings
        const bookingsResult = await bookingService.getBookings({ status: 'pending' });
        if (bookingsResult.success) {
          setPendingBookings((bookingsResult.data.results || bookingsResult.data).slice(0, 5));
        }

        // Fetch pitches
        const pitchesResult = await pitchService.getPitches({ owner: user.id });
        if (pitchesResult.success) {
          setPitches(pitchesResult.data.results || pitchesResult.data);
        }
      } catch (err) {
        setError('Failed to fetch dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user.id]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleConfirmBooking = async (bookingId) => {
    try {
      const result = await bookingService.confirmBooking(bookingId);
      if (result.success) {
        // Remove the booking from the pending list
        setPendingBookings(pendingBookings.filter(booking => booking.id !== bookingId));
      } else {
        alert(result.error || 'Failed to confirm booking');
      }
    } catch (err) {
      alert('An error occurred while confirming the booking');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        const result = await bookingService.cancelBooking(bookingId);
        if (result.success) {
          // Remove the booking from the pending list
          setPendingBookings(pendingBookings.filter(booking => booking.id !== bookingId));
        } else {
          alert(result.error || 'Failed to cancel booking');
        }
      } catch (err) {
        alert('An error occurred while cancelling the booking');
      }
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user.first_name}!</h1>
        <p>Here's what's happening with your pitches.</p>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Pending Bookings</h2>
            <Link to="/bookings" className="view-all-link">View All</Link>
          </div>
          
          {pendingBookings.length === 0 ? (
            <div className="empty-state">
              <p>You don't have any pending bookings.</p>
            </div>
          ) : (
            <div className="dashboard-list">
              {pendingBookings.map(booking => (
                <div key={booking.id} className="dashboard-item">
                  <div className="item-info">
                    <h3>{booking.pitch.name}</h3>
                    <p>{formatDate(booking.date)} at {booking.start_time}</p>
                    <p>Player: {booking.player.first_name} {booking.player.last_name}</p>
                  </div>
                  <div className="item-actions">
                    <button 
                      className="confirm-button"
                      onClick={() => handleConfirmBooking(booking.id)}
                    >
                      Confirm
                    </button>
                    <button 
                      className="cancel-button"
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Your Pitches</h2>
            <Link to="/pitches" className="view-all-link">Manage</Link>
          </div>
          
          {pitches.length === 0 ? (
            <div className="empty-state">
              <p>You haven't added any pitches yet.</p>
              <Link to="/pitches/add" className="cta-button">Add a Pitch</Link>
            </div>
          ) : (
            <div className="dashboard-list">
              {pitches.map(pitch => (
                <div key={pitch.id} className="dashboard-item">
                  <div className="item-info">
                    <h3>{pitch.name}</h3>
                    <p>{pitch.location}</p>
                    <p>{formatPrice(pitch.price_per_hour)}/hour</p>
                  </div>
                  <div className="item-rating">
                    {pitch.average_rating > 0 ? (
                      <span>Rating: {pitch.average_rating.toFixed(1)}/5</span>
                    ) : (
                      <span>No ratings yet</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          
          <div className="quick-actions">
            <Link to="/pitches/add" className="action-button">
              Add a Pitch
            </Link>
            <Link to="/bookings" className="action-button">
              Manage Bookings
            </Link>
            <Link to="/tournaments/add" className="action-button">
              Create Tournament
            </Link>
            <Link to="/messages" className="action-button">
              Messages
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
