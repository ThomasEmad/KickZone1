import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import BookingCard from './BookingCard';
import Loading from '../common/Loading';
import '../../styles/components/BookingList.css';

const BookingList = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);

      try {
        let params = {};

        if (filter === 'upcoming') {
          // Upcoming: future dates, pending or confirmed
          const today = new Date().toISOString().split('T')[0];
          params.date__gte = today;
          params.status__in = ['pending', 'confirmed'];
        } else if (filter === 'past') {
          params.status = 'completed';
        } else if (filter === 'cancelled') {
          params.status = 'cancelled';
        } else if (filter === 'all') {
          // No params for all
        }

        const result = await bookingService.getBookings(params);

        console.log('API Response:', result); // Debug log

        if (result.success) {
          setBookings(result.data.results || result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        console.error('Fetch error:', err); // Debug log
        setError('Failed to fetch bookings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [filter]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="booking-list">
      <div className="booking-list-header">
        <h1>My Bookings</h1>
        
        <div className="booking-filters">
          <button
            className={`filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            All
          </button>

          <button
            className={`filter-button ${filter === 'upcoming' ? 'active' : ''}`}
            onClick={() => handleFilterChange('upcoming')}
          >
            Upcoming
          </button>

          <button
            className={`filter-button ${filter === 'past' ? 'active' : ''}`}
            onClick={() => handleFilterChange('past')}
          >
            Past
          </button>

          <button
            className={`filter-button ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => handleFilterChange('cancelled')}
          >
            Cancelled
          </button>
        </div>
      </div>
      
      {bookings.length === 0 ? (
        <div className="no-bookings">
          <p>No {filter} bookings found.</p>
        </div>
      ) : (
        <div className="booking-cards">
          {bookings.map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingList;
