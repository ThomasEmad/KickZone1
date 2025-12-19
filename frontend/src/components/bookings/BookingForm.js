import React, { useState, useEffect } from 'react';
import { pitchService } from '../../services/pitchService';
import { bookingService } from '../../services/bookingService';
import Loading from '../common/Loading';
import '../../styles/components/BookingForm.css';

const BookingForm = ({ pitchId, onBookingSuccess }) => {
  const [pitch, setPitch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(1);
  const [availability, setAvailability] = useState(null);
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const fetchPitch = async () => {
      try {
        const result = await pitchService.getPitch(pitchId);
        if (result.success) {
          setPitch(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch pitch details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPitch();
  }, [pitchId]);

  useEffect(() => {
    if (selectedDate && pitch) {
      const fetchAvailability = async () => {
        try {
          const result = await pitchService.getPitchAvailability(pitchId, selectedDate);
          if (result.success) {
            setAvailability(result.data);
          } else {
            setError(result.error);
          }
        } catch (err) {
          setError('Failed to fetch pitch availability. Please try again later.');
        }
      };

      fetchAvailability();
    }
  }, [selectedDate, pitchId, pitch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      // Calculate end time based on duration
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + duration * 60;
      const endHours = Math.floor(totalMinutes / 60);
      const endMinutes = totalMinutes % 60;
      const endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;

      const bookingData = {
        pitch_id: pitchId,
        date: selectedDate,
        start_time: selectedTime,
        end_time: endTime,
      };

      const result = await bookingService.createBooking(bookingData);
      if (result.success) {
        setBooking(result.data);
        if (onBookingSuccess) {
          onBookingSuccess(result.data);
        }
      } else {
        setSubmitError(result.error);
      }
    } catch (err) {
      setSubmitError('Failed to create booking. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  const getAvailableTimeSlots = () => {
    if (!availability || !availability.available) {
      return [];
    }

    const { opening_time, closing_time, booked_slots } = availability;
    if (!opening_time || !closing_time) {
      return [];
    }

    const [openHours, openMinutes] = opening_time.split(':').map(Number);
    const [closeHours, closeMinutes] = closing_time.split(':').map(Number);

    if (isNaN(openHours) || isNaN(openMinutes) || isNaN(closeHours) || isNaN(closeMinutes)) {
      return [];
    }

    // Convert to minutes since midnight
    const openTime = openHours * 60 + openMinutes;
    const closeTime = closeHours * 60 + closeMinutes;

    // Create time slots
    const slots = [];
    const safeBookedSlots = Array.isArray(booked_slots) ? booked_slots : [];
    for (let time = openTime; time < closeTime; time += 30) {
      const hours = Math.floor(time / 60);
      const minutes = time % 60;
      const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

      // Check if this time slot is available for the selected duration
      const endTime = time + duration * 60;
      if (endTime <= closeTime) {
        // Check if this time slot conflicts with any booked slots
        let isAvailable = true;
        for (const slot of safeBookedSlots) {
          if (!slot.start_time || !slot.end_time) continue;
          const [slotStartHours, slotStartMinutes] = slot.start_time.split(':').map(Number);
          const [slotEndHours, slotEndMinutes] = slot.end_time.split(':').map(Number);
          if (isNaN(slotStartHours) || isNaN(slotStartMinutes) || isNaN(slotEndHours) || isNaN(slotEndMinutes)) continue;
          const slotStart = slotStartHours * 60 + slotStartMinutes;
          const slotEnd = slotEndHours * 60 + slotEndMinutes;

          if ((time < slotEnd && endTime > slotStart)) {
            isAvailable = false;
            break;
          }
        }

        if (isAvailable) {
          slots.push(timeStr);
        }
      }
    }

    return slots;
  };

  const calculatePrice = () => {
    if (!pitch) return 0;
    return pitch.price_per_hour * duration;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!pitch) {
    return <div className="error-message">Pitch not found</div>;
  }

  if (booking) {
    return (
      <div className="booking-success">
        <h2>Booking Created Successfully!</h2>
        <div className="booking-details">
          <p><strong>Pitch:</strong> {pitch.name}</p>
          <p><strong>Date:</strong> {selectedDate}</p>
          <p><strong>Time:</strong> {selectedTime} - {booking.end_time}</p>
          <p><strong>Duration:</strong> {duration} hour(s)</p>
          <p><strong>Total Price:</strong> {formatPrice(booking.total_price)}</p>
          <p><strong>Status:</strong> {booking.status}</p>
        </div>
        {booking.status === 'pending' && (
          <p className="booking-note">
            Your booking is pending confirmation from the pitch owner.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="booking-form">
      <h2>Book {pitch.name}</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={getMinDate()}
            required
          />
        </div>

        {selectedDate && availability && (
          <div className="availability-info">
            {availability.available ? (
              <div>
                <p>Available from {availability.opening_time} to {availability.closing_time}</p>
              </div>
            ) : (
              <p className="unavailable">Pitch is not available on this date</p>
            )}
          </div>
        )}

        {selectedDate && availability && availability.available && (
          <>
            <div className="form-group">
              <label htmlFor="time">Start Time</label>
              <select
                id="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                required
              >
                <option value="">Select a time</option>
                {getAvailableTimeSlots().map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duration (hours)</label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                required
              >
                <option value={1}>1 hour</option>
                <option value={1.5}>1.5 hours</option>
                <option value={2}>2 hours</option>
                <option value={2.5}>2.5 hours</option>
                <option value={3}>3 hours</option>
              </select>
            </div>

            <div className="price-info">
              <p>Total Price: {formatPrice(calculatePrice())}</p>
            </div>

            {submitError && (
              <div className="error-message">{submitError}</div>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={submitting || !selectedTime}
            >
              {submitting ? 'Creating Booking...' : 'Create Booking'}
            </button>
          </>
        )}
      </form>
    </div>
  );
};

export default BookingForm;
