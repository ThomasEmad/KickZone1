import React, { useState, useEffect } from 'react';
import { pitchService } from '../../services/pitchService';
import { bookingService } from '../../services/bookingService';
import EnhancedErrorDisplay from '../common/EnhancedErrorDisplay';
import {
  validateRequired,
  validateDate,
  validateTime,
  validateFutureDate,
  validatePositiveNumber
} from '../../utils/validators';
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
  const [validationErrors, setValidationErrors] = useState({});

  // Real-time validation functions
  const validateDateField = (date) => {
    if (!date) {
      return 'Date is required';
    }
    if (!validateDate(date)) {
      return 'Please enter a valid date';
    }
    if (!validateFutureDate(date)) {
      return 'Date must be in the future';
    }
    return '';
  };

  const validateTimeField = (time) => {
    if (!time) {
      return 'Start time is required';
    }
    if (!validateTime(time)) {
      return 'Please enter a valid time (HH:MM)';
    }
    return '';
  };

  const validateDurationField = (durationValue) => {
    if (!durationValue || durationValue < 0.5) {
      return 'Duration must be at least 0.5 hours';
    }
    if (!validatePositiveNumber(durationValue)) {
      return 'Duration must be a positive number';
    }
    return '';
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    if (error) setError(null);
    
    // Validate date
    const dateError = validateDateField(date);
    setValidationErrors(prev => ({
      ...prev,
      date: dateError
    }));
    
    // Reset time and availability when date changes
    if (selectedTime) setSelectedTime('');
    setAvailability(null);
  };

  const handleTimeChange = (e) => {
    const time = e.target.value;
    setSelectedTime(time);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    if (error) setError(null);
    
    // Validate time
    const timeError = validateTimeField(time);
    setValidationErrors(prev => ({
      ...prev,
      time: timeError
    }));
  };

  const handleDurationChange = (e) => {
    const durationValue = Number(e.target.value);
    setDuration(durationValue);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    if (error) setError(null);
    
    // Validate duration
    const durationError = validateDurationField(durationValue);
    setValidationErrors(prev => ({
      ...prev,
      duration: durationError
    }));
  };

  const isFormValid = () => {
    const dateError = validateDateField(selectedDate);
    const timeError = validateTimeField(selectedTime);
    const durationError = validateDurationField(duration);
    
    return !dateError && !timeError && !durationError && selectedDate && selectedTime;
  };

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
    setError(null);

    // Final validation check
    if (!isFormValid()) {
      setError({
        type: 'validation',
        message: 'Please fix the validation errors below',
        code: 'FORM_VALIDATION_ERROR',
        details: Object.entries(validationErrors)
          .filter(([field, error]) => error)
          .map(([field, error]) => ({ field, message: error }))
      });
      setSubmitting(false);
      return;
    }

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
        // Parse the error response from backend
        const errorData = parseBackendError(result.error || result);
        setError(errorData);
      }
    } catch (err) {
      // Handle network or unexpected errors
      const errorData = parseNetworkError(err);
      setError(errorData);
    } finally {
      setSubmitting(false);
    }
  };

  // Parse backend API errors
  const parseBackendError = (errorResponse) => {
    if (errorResponse.response && errorResponse.response.data) {
      const data = errorResponse.response.data;
      
      // Handle Django REST framework error format
      if (data.error) {
        return {
          type: getErrorType(data.error.code),
          code: data.error.code,
          message: data.error.message,
          field: data.error.field,
          details: data.error.details || [],
          retry_after: data.error.retry_after
        };
      }
      
      // Handle field validation errors
      if (data.date || data.start_time || data.end_time || data.pitch_id) {
        const fieldErrors = [];
        Object.entries(data).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => {
              fieldErrors.push({ field, message: msg });
            });
          }
        });
        
        return {
          type: 'validation',
          code: 'FIELD_VALIDATION_ERROR',
          message: 'Please fix the following errors:',
          details: fieldErrors
        };
      }
    }
    
    // Fallback for unknown error format
    return {
      type: 'validation',
      code: 'BOOKING_ERROR',
      message: 'Failed to create booking. Please try again.',
      details: [{
        field: 'general',
        message: 'Unable to process booking request'
      }]
    };
  };

  // Parse network errors
  const parseNetworkError = (error) => {
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      return {
        type: 'network',
        code: 'NETWORK_ERROR',
        message: 'Unable to connect to the server. Please check your internet connection and try again.'
      };
    }
    
    return {
      type: 'network',
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred. Please try again.',
      details: [{
        field: 'general',
        message: error.message || 'Please check your internet connection'
      }]
    };
  };

  // Determine error type based on error code
  const getErrorType = (errorCode) => {
    const errorTypeMap = {
      'VALIDATION_ERROR': 'validation',
      'SECURITY_VIOLATION': 'security',
      'BUSINESS_RULE_VIOLATION': 'business',
      'RATE_LIMIT_EXCEEDED': 'rateLimit',
      'PERMISSION_DENIED': 'permission',
      'AUTHENTICATION_REQUIRED': 'security',
      'BOOKING_CONFLICT': 'business',
      'PITCH_UNAVAILABLE': 'business'
    };
    
    return errorTypeMap[errorCode] || 'validation';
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
            onChange={handleDateChange}
            min={getMinDate()}
            className={validationErrors.date ? 'error' : ''}
            required
          />
          {validationErrors.date && (
            <span className="field-error">{validationErrors.date}</span>
          )}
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
                onChange={handleTimeChange}
                className={validationErrors.time ? 'error' : ''}
                required
              >
                <option value="">Select a time</option>
                {getAvailableTimeSlots().map(slot => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {validationErrors.time && (
                <span className="field-error">{validationErrors.time}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duration (hours)</label>
              <select
                id="duration"
                value={duration}
                onChange={handleDurationChange}
                className={validationErrors.duration ? 'error' : ''}
                required
              >
                <option value={1}>1 hour</option>
                <option value={1.5}>1.5 hours</option>
                <option value={2}>2 hours</option>
                <option value={2.5}>2.5 hours</option>
                <option value={3}>3 hours</option>
              </select>
              {validationErrors.duration && (
                <span className="field-error">{validationErrors.duration}</span>
              )}
            </div>

            <div className="price-info">
              <p>Total Price: {formatPrice(calculatePrice())}</p>
            </div>

            {submitError && (
              <EnhancedErrorDisplay
                error={submitError}
                type={submitError.type || 'validation'}
                onDismiss={() => setSubmitError(null)}
                retryAction={submitError.type === 'network' ? () => {
                  setSubmitError(null);
                  setTimeout(() => handleSubmit(new Event('submit')), 100);
                } : null}
              />
            )}
            
            {error && (
              <EnhancedErrorDisplay
                error={error}
                type={error.type || 'validation'}
                onDismiss={() => setError(null)}
                retryAction={error.type === 'network' ? () => {
                  setError(null);
                  setTimeout(() => handleSubmit(new Event('submit')), 100);
                } : null}
              />
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={submitting || !selectedTime || !isFormValid()}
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
