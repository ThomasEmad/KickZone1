import React from 'react';
import BookingList from '../components/bookings/BookingList';
import '../styles/pages/Bookings.css';

const Bookings = () => {
  return (
    <div className="bookings-page">
      <div className="container">
        <BookingList />
      </div>
    </div>
  );
};

export default Bookings;
