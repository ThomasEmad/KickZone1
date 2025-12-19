import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about">
      <div className="container">
        <h1>About KickZone</h1>
        <div className="about-content">
          <div className="about-text">
            <p>
              KickZone is a revolutionary platform designed to connect football enthusiasts with quality pitches in their area. Our mission is to make football pitch booking as simple and convenient as possible, allowing players to focus on what they love most - playing the game.
            </p>
            <p>
              Founded in 2023, KickZone has quickly become the go-to platform for football players and pitch owners alike. With our user-friendly interface and secure payment system, booking a pitch has never been easier.
            </p>
            <p>
              Whether you're a casual player looking for a weekend game or a tournament organizer in need of multiple pitches, KickZone has you covered. Our extensive network of pitches ensures that you'll find the perfect venue for your football needs.
            </p>
          </div>
          
          <div className="about-values">
            <h2>Our Values</h2>
            <div className="values-grid">
              <div className="value-card">
                <h3>Convenience</h3>
                <p>We make booking football pitches quick and easy, saving you time and effort.</p>
              </div>
              
              <div className="value-card">
                <h3>Quality</h3>
                <p>We partner with the best pitch owners to ensure you have access to top-quality facilities.</p>
              </div>
              
              <div className="value-card">
                <h3>Community</h3>
                <p>We're building a community of football enthusiasts who share a passion for the game.</p>
              </div>
              
              <div className="value-card">
                <h3>Innovation</h3>
                <p>We're constantly improving our platform to provide the best possible experience for our users.</p>
              </div>
            </div>
          </div>
          
          <div className="about-team">
            <h2>Our Team</h2>
            <p>
              KickZone was founded by a team of football enthusiasts and tech experts who saw a need for a better way to book football pitches. Our combined passion for football and technology drives us to create the best possible platform for our users.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
