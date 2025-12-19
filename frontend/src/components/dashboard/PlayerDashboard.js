import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { tournamentService } from '../../services/tournamentService';
import Loading from '../common/Loading';
import '../../styles/components/Dashboard.css';

const PlayerDashboard = () => {
  const { user } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch upcoming bookings
        const bookingsResult = await bookingService.getBookings({ status: 'confirmed' });
        if (bookingsResult.success) {
          setUpcomingBookings((bookingsResult.data.results || bookingsResult.data).slice(0, 3));
        }

        // Fetch tournaments
        const tournamentsResult = await tournamentService.getTournaments();
        if (tournamentsResult.success) {
          setTournaments((tournamentsResult.data.results || tournamentsResult.data).slice(0, 3));
        }
      } catch (err) {
        setError('Failed to fetch dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
        <p>Here's what's happening with your football activities.</p>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Upcoming Bookings</h2>
            <Link to="/bookings" className="view-all-link">View All</Link>
          </div>
          
          {upcomingBookings.length === 0 ? (
            <div className="empty-state">
              <p>You don't have any upcoming bookings.</p>
              <Link to="/pitches" className="cta-button">Find a Pitch</Link>
            </div>
          ) : (
            <div className="dashboard-list">
              {upcomingBookings.map(booking => (
                <div key={booking.id} className="dashboard-item">
                  <div className="item-info">
                    <h3>{booking.pitch.name}</h3>
                    <p>{formatDate(booking.date)} at {booking.start_time}</p>
                    <p>{booking.pitch.location}</p>
                  </div>
                  <div className="item-price">
                    {formatPrice(booking.total_price)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Tournaments</h2>
            <Link to="/tournaments" className="view-all-link">View All</Link>
          </div>
          
          {tournaments.length === 0 ? (
            <div className="empty-state">
              <p>No tournaments available at the moment.</p>
            </div>
          ) : (
            <div className="dashboard-list">
              {tournaments.map(tournament => (
                <div key={tournament.id} className="dashboard-item">
                  <div className="item-info">
                    <h3>{tournament.name}</h3>
                    <p>{formatDate(tournament.date)} at {tournament.start_time}</p>
                    <p>{tournament.pitch.name}</p>
                  </div>
                  <div className="item-status">
                    {tournament.teams && tournament.teams.length >= tournament.max_teams ? 'Full' : 'Open'}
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
            <Link to="/pitches" className="action-button">
              Find a Pitch
            </Link>
            <Link to="/bookings" className="action-button">
              My Bookings
            </Link>
            <Link to="/tournaments" className="action-button">
              Tournaments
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

export default PlayerDashboard;
