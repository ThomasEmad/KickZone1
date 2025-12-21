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
  const [filter, setFilter] = useState('upcoming'); // Default to upcoming to hide completed bookings

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);

      try {
        let params = {};

        if (filter === 'upcoming') {
          // Upcoming: today and future dates, pending or confirmed
          const today = new Date().toLocaleDateString('en-CA'); // Get local date in YYYY-MM-DD format
          console.log('🔍 Today\'s local date:', today);
          params.date__gte = today; // Include today and future dates
          params.status__in = ['pending', 'confirmed'];

        } else if (filter === 'past') {
          // Past: completed bookings only
          params.status = 'completed';
        } else if (filter === 'cancelled') {
          // Cancelled: cancelled bookings
          params.status = 'cancelled';
        } else if (filter === 'all') {
          // All: no filtering
        }

        const result = await bookingService.getBookings(params);

        console.log('API Response:', result); // Debug log

        if (result.success) {
          let fetchedBookings = result.data.results || result.data;
          
          console.log('📥 Fetched bookings:', fetchedBookings.map(b => ({id: b.id, status: b.status, date: b.date})));
          
          // Additional client-side filtering for upcoming bookings to ensure cancelled ones are excluded
          if (filter === 'upcoming') {
            const today = new Date().toLocaleDateString('en-CA');
            fetchedBookings = fetchedBookings.filter(booking => {
              const isValidUpcoming = booking.status !== 'cancelled' && 
                                    ['pending', 'confirmed'].includes(booking.status) &&
                                    booking.date >= today; // Include today and future dates
              
              if (!isValidUpcoming && booking.status === 'cancelled') {
                console.log('🚫 Client-side filter: Excluding cancelled booking from upcoming:', booking.id);
              }
              
              return isValidUpcoming;
            });
          }
          
          console.log('✅ Final bookings after client-side filtering:', fetchedBookings.map(b => ({id: b.id, status: b.status})));
          setBookings(fetchedBookings);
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

  const handleBookingCancel = (cancelledBookingId) => {
    console.log('🚫 Cancelling booking:', cancelledBookingId, 'Current filter:', filter);
    
    // Update the booking status to 'cancelled'
    setBookings(prevBookings => {
      const updatedBookings = prevBookings.map(booking => 
        booking.id === cancelledBookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      );
      
      console.log('📋 Updated bookings after cancellation:', updatedBookings.map(b => ({id: b.id, status: b.status})));
      
      // Always filter out cancelled bookings - they're not upcoming anymore
      const filteredBookings = updatedBookings.filter(booking => {
        const today = new Date().toLocaleDateString('en-CA');
        const isUpcoming = booking.status !== 'cancelled' && 
                          ['pending', 'confirmed'].includes(booking.status) &&
                          booking.date >= today; // Include today and future dates
        
        if (booking.id === cancelledBookingId) {
          console.log(`🏷️ Booking ${booking.id} status: ${booking.status}, isUpcoming: ${isUpcoming}`);
        }
        
        return isUpcoming;
      });
      
      console.log('🎯 Final filtered bookings for upcoming view:', filteredBookings.map(b => ({id: b.id, status: b.status})));
      return filteredBookings;
    });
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
        <p className="booking-subtitle">
          {filter === 'upcoming' && 'Current and future reservations (including today)'}

          {filter === 'past' && 'Completed reservations'}
          {filter === 'cancelled' && 'Cancelled reservations'}
          {filter === 'all' && 'All your reservations'}
        </p>
        
        <div className="booking-filters">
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
            Completed
          </button>

          <button
            className={`filter-button ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => handleFilterChange('cancelled')}
          >
            Cancelled
          </button>

          <button
            className={`filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            All
          </button>
        </div>
      </div>
      
      {bookings.length === 0 ? (
        <div className="no-bookings">
          <p>
            {filter === 'upcoming' && 'No upcoming bookings found. Your future reservations will appear here.'}

            {filter === 'past' && 'No completed bookings found.'}
            {filter === 'cancelled' && 'No cancelled bookings found.'}
            {filter === 'all' && 'No bookings found.'}
          </p>
          {filter === 'upcoming' && (
            <p className="no-bookings-hint">
              💡 Tip: Today's bookings and future reservations will appear here. Past bookings are hidden.
            </p>
          )}
        </div>
      ) : (
        <div className="booking-cards">
          {bookings.map(booking => {
            // Additional safety check: don't render cancelled bookings in upcoming view
            if (filter === 'upcoming' && booking.status === 'cancelled') {
              console.log('Skipping cancelled booking in upcoming view:', booking.id);
              return null;
            }
            
            return (
              <BookingCard 
                key={booking.id} 
                booking={booking} 
                onCancel={handleBookingCancel}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BookingList;
