import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages/Home.css';

const Home = () => {
  return (
    <div className="home">
      <div className="hero">
        <div className="hero-content">
          <h1>Find and Book Football Pitches with Ease</h1>
          <p>KickZone connects football enthusiasts with quality pitches in their area. Book, pay, and play in just a few clicks.</p>
          <div className="hero-buttons">
            <Link to="/pitches" className="primary-button">Find Pitches</Link>
            <Link to="/register" className="secondary-button">Join Now</Link>
          </div>
        </div>
      </div>
      
      <div className="features">
        <div className="container">
          <h2>Why Choose KickZone?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🏟️</div>
              <h3>Wide Selection</h3>
              <p>Choose from a variety of football pitches with different surfaces, sizes, and facilities.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Easy Booking</h3>
              <p>Book your preferred pitch in just a few clicks with our intuitive booking system.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">💳</div>
              <h3>Secure Payment</h3>
              <p>Pay securely online with multiple payment options and instant confirmation.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Reviews & Ratings</h3>
              <p>Make informed decisions with reviews and ratings from other players.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h3>Tournaments</h3>
              <p>Join or organize tournaments and compete with other football enthusiasts.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Mobile Friendly</h3>
              <p>Access KickZone on any device, anywhere, anytime.</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="how-it-works">
        <div className="container">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Find a Pitch</h3>
              <p>Browse through our selection of football pitches in your area.</p>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <h3>Book a Slot</h3>
              <p>Select your preferred date and time, and book the pitch instantly.</p>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <h3>Pay Online</h3>
              <p>Make a secure payment online and receive instant confirmation.</p>
            </div>
            
            <div className="step">
              <div className="step-number">4</div>
              <h3>Play & Enjoy</h3>
              <p>Show up at the scheduled time and enjoy your game!</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="cta">
        <div className="container">
          <h2>Ready to Play?</h2>
          <p>Join thousands of football players who are already using KickZone to book pitches.</p>
          <Link to="/register" className="primary-button">Get Started Now</Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
