import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import '../../styles/components/Header.css';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <i className="fas fa-futbol"></i>
          KickZone
        </Link>
        
        <nav className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <Link to="/pitches" className="nav-link">Pitches</Link>
          <Link to="/tournaments" className="nav-link">Tournaments</Link>
          
          {isAuthenticated ? (
            <>
              {user.user_type === 'owner' && (
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              )}
              <Link to="/profile" className="nav-link">My Profile</Link>
              <Link to="/bookings" className="nav-link">My Bookings</Link>
              <Link to="/messages" className="nav-link">Messages</Link>
              <div className="user-menu">
                <Link to="/profile" className="username">{user.first_name || user.username}</Link>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          )}
        </nav>
        
        <div className="header-actions">
          <ThemeToggle />
          <button
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
            aria-label="Toggle mobile menu"
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
