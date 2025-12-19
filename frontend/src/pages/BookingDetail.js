import React from 'react';
import BookingDetail from '../components/bookings/BookingDetail';
import '../styles/pages/BookingDetail.css';

const BookingDetailPage = () => {
  return (
    <div className="booking-detail-page">
      <div className="container">
        <BookingDetail />
      </div>
    </div>
  );
};

export default BookingDetailPage;
