import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { pitchService } from '../../services/pitchService';
import { userService } from '../../services/userService';
import { tournamentService } from '../../services/tournamentService';
import Loading from '../common/Loading';
import '../../styles/components/Dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPitches: 0,
    totalBookings: 0,
    totalTournaments: 0,
    pendingBookings: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch users count
        const usersResult = await userService.getUsers();
        if (usersResult.success) {
          setStats(prev => ({ ...prev, totalUsers: usersResult.data.count || (usersResult.data.results || usersResult.data).length }));
        }

        // Fetch pitches count
        const pitchesResult = await pitchService.getPitches();
        if (pitchesResult.success) {
          setStats(prev => ({ ...prev, totalPitches: pitchesResult.data.count || (pitchesResult.data.results || pitchesResult.data).length }));
        }

        // Fetch bookings count
        const bookingsResult = await bookingService.getBookings();
        if (bookingsResult.success) {
          const bookings = bookingsResult.data.results || bookingsResult.data;
          setStats(prev => ({ 
            ...prev, 
            totalBookings: bookings.length,
            pendingBookings: bookings.filter(b => b.status === 'pending').length
          }));
        }

        // Fetch tournaments count
        const tournamentsResult = await tournamentService.getTournaments();
        if (tournamentsResult.success) {
          setStats(prev => ({ ...prev, totalTournaments: tournamentsResult.data.count || (tournamentsResult.data.results || tournamentsResult.data).length }));
        }
      } catch (err) {
        setError('Failed to fetch dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
        <p>Here's an overview of the KickZone platform.</p>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-stats">
          <div className="stat-card">
            <h2>{stats.totalUsers}</h2>
            <p>Total Users</p>
            <Link to="/admin/users" className="stat-link">Manage</Link>
          </div>
          
          <div className="stat-card">
            <h2>{stats.totalPitches}</h2>
            <p>Total Pitches</p>
            <Link to="/admin/pitches" className="stat-link">Manage</Link>
          </div>
          
          <div className="stat-card">
            <h2>{stats.totalBookings}</h2>
            <p>Total Bookings</p>
            <Link to="/admin/bookings" className="stat-link">Manage</Link>
          </div>
          
          <div className="stat-card">
            <h2>{stats.totalTournaments}</h2>
            <p>Total Tournaments</p>
            <Link to="/admin/tournaments" className="stat-link">Manage</Link>
          </div>
        </div>
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          
          <div className="quick-actions">
            <Link to="/admin/users" className="action-button">
              Manage Users
            </Link>
            <Link to="/admin/pitches" className="action-button">
              Manage Pitches
            </Link>
            <Link to="/admin/bookings" className="action-button">
              Manage Bookings
            </Link>
            <Link to="/admin/promotions" className="action-button">
              Manage Promotions
            </Link>
            <Link to="/admin/settings" className="action-button">
              System Settings
            </Link>
          </div>
        </div>
        
        {stats.pendingBookings > 0 && (
          <div className="dashboard-section alert">
            <div className="section-header">
              <h2>Pending Bookings</h2>
              <Link to="/admin/bookings?status=pending" className="view-all-link">View All</Link>
            </div>
            
            <div className="alert-message">
              <p>You have {stats.pendingBookings} pending booking{stats.pendingBookings > 1 ? 's' : ''} that need attention.</p>
              <Link to="/admin/bookings?status=pending" className="cta-button">Review Now</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
