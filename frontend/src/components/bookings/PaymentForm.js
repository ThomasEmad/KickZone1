import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/paymentService';
import EnhancedErrorDisplay from '../common/EnhancedErrorDisplay';
import {
  validateCreditCard,
  validateExpiryDate,
  validateCVV,
  validateCardholderName,
  validateRequired
} from '../../utils/validators';
import Loading from '../common/Loading';
import '../../styles/components/PaymentForm.css';

const PaymentForm = ({ bookingId, onPaymentSuccess }) => {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  // Payment form fields
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Payment validation functions
  const validateCardNumberField = (number) => {
    if (!number.trim()) {
      return 'Card number is required';
    }
    if (!validateCreditCard(number)) {
      return 'Please enter a valid credit card number';
    }
    return '';
  };

  const validateExpiryDateField = (date) => {
    if (!date.trim()) {
      return 'Expiry date is required';
    }
    if (!validateExpiryDate(date)) {
      return 'Please enter a valid expiry date (MM/YY)';
    }
    return '';
  };

  const validateCvvField = (cvvValue) => {
    if (!cvvValue.trim()) {
      return 'CVV is required';
    }
    if (!validateCVV(cvvValue)) {
      return 'CVV must be 3-4 digits';
    }
    return '';
  };

  const validateCardholderNameField = (name) => {
    if (!name.trim()) {
      return 'Cardholder name is required';
    }
    if (!validateCardholderName(name)) {
      return 'Cardholder name must be 2-50 characters, letters, spaces, hyphens and apostrophes only';
    }
    return '';
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\s/g, ''); // Remove spaces
    setCardNumber(value);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    
    // Validate card number
    const cardError = validateCardNumberField(value);
    setValidationErrors(prev => ({
      ...prev,
      cardNumber: cardError
    }));
  };

  const handleExpiryDateChange = (e) => {
    let value = e.target.value;
    
    // Auto-format MM/YY
    if (value.length === 2 && !value.includes('/')) {
      value = value + '/';
    }
    
    setExpiryDate(value);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    
    // Validate expiry date
    const expiryError = validateExpiryDateField(value);
    setValidationErrors(prev => ({
      ...prev,
      expiryDate: expiryError
    }));
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Only digits
    setCvv(value);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    
    // Validate CVV
    const cvvError = validateCvvField(value);
    setValidationErrors(prev => ({
      ...prev,
      cvv: cvvError
    }));
  };

  const handleCardholderNameChange = (e) => {
    const value = e.target.value;
    setCardholderName(value);
    
    // Clear errors
    if (submitError) setSubmitError(null);
    
    // Validate cardholder name
    const nameError = validateCardholderNameField(value);
    setValidationErrors(prev => ({
      ...prev,
      cardholderName: nameError
    }));
  };

  const isFormValid = () => {
    if (paymentMethod === 'card') {
      const cardError = validateCardNumberField(cardNumber);
      const expiryError = validateExpiryDateField(expiryDate);
      const cvvError = validateCvvField(cvv);
      const nameError = validateCardholderNameField(cardholderName);
      
      return !cardError && !expiryError && !cvvError && !nameError && cardNumber && expiryDate && cvv && cardholderName;
    }
    return true; // PayPal doesn't need additional validation
  };

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const result = await bookingService.getBooking(bookingId);
        if (result.success) {
          setBooking(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch booking details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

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
      const result = await paymentService.processPayment(booking.payment.id, {
        payment_method: paymentMethod,
        card_number: paymentMethod === 'card' ? cardNumber : null,
        expiry_date: paymentMethod === 'card' ? expiryDate : null,
        cvv: paymentMethod === 'card' ? cvv : null,
        cardholder_name: paymentMethod === 'card' ? cardholderName : null,
      });

      if (result.success) {
        if (onPaymentSuccess) {
          onPaymentSuccess();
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
      if (data.card_number || data.expiry_date || data.cvv || data.cardholder_name) {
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
      code: 'PAYMENT_ERROR',
      message: 'Payment failed. Please check your payment details and try again.',
      details: [{
        field: 'general',
        message: 'Unable to process payment'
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
      'PAYMENT_FAILED': 'business',
      'INSUFFICIENT_FUNDS': 'business',
      'CARD_DECLINED': 'business'
    };
    
    return errorTypeMap[errorCode] || 'validation';
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!booking) {
    return <div className="error-message">Booking not found</div>;
  }

  return (
    <div className="payment-form">
      <h2>Payment for Booking</h2>
      
      <div className="booking-summary">
        <h3>Booking Details</h3>
        <div className="booking-info">
          <p><strong>Pitch:</strong> {booking.pitch.name}</p>
          <p><strong>Date:</strong> {booking.date}</p>
          <p><strong>Time:</strong> {booking.start_time} - {booking.end_time}</p>
          <p><strong>Total Price:</strong> {formatPrice(booking.total_price)}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Payment Method</label>
          <div className="payment-methods">
            <label className="payment-method">
              <input
                type="radio"
                name="payment_method"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={() => setPaymentMethod('card')}
              />
              <span>Credit/Debit Card</span>
            </label>
            <label className="payment-method">
              <input
                type="radio"
                name="payment_method"
                value="paypal"
                checked={paymentMethod === 'paypal'}
                onChange={() => setPaymentMethod('paypal')}
              />
              <span>PayPal</span>
            </label>
          </div>
        </div>

        {paymentMethod === 'card' && (
          <div className="card-details">
            <div className="form-group">
              <label htmlFor="card_number">Card Number</label>
              <input
                type="text"
                id="card_number"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={handleCardNumberChange}
                className={validationErrors.cardNumber ? 'error' : ''}
                required
              />
              {validationErrors.cardNumber && (
                <span className="field-error">{validationErrors.cardNumber}</span>
              )}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="expiry_date">Expiry Date</label>
                <input
                  type="text"
                  id="expiry_date"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={handleExpiryDateChange}
                  className={validationErrors.expiryDate ? 'error' : ''}
                  required
                />
                {validationErrors.expiryDate && (
                  <span className="field-error">{validationErrors.expiryDate}</span>
                )}
              </div>
              <div className="form-group">
                <label htmlFor="cvv">CVV</label>
                <input
                  type="text"
                  id="cvv"
                  placeholder="123"
                  value={cvv}
                  onChange={handleCvvChange}
                  className={validationErrors.cvv ? 'error' : ''}
                  required
                />
                {validationErrors.cvv && (
                  <span className="field-error">{validationErrors.cvv}</span>
                )}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="cardholder_name">Cardholder Name</label>
              <input
                type="text"
                id="cardholder_name"
                placeholder="John Doe"
                value={cardholderName}
                onChange={handleCardholderNameChange}
                className={validationErrors.cardholderName ? 'error' : ''}
                required
              />
              {validationErrors.cardholderName && (
                <span className="field-error">{validationErrors.cardholderName}</span>
              )}
            </div>
          </div>
        )}

        {paymentMethod === 'paypal' && (
          <div className="paypal-details">
            <p>You will be redirected to PayPal to complete your payment.</p>
          </div>
        )}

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
          disabled={submitting || !isFormValid()}
        >
          {submitting ? 'Processing Payment...' : `Pay ${formatPrice(booking.total_price)}`}
        </button>
      </form>
    </div>
  );
};

export default PaymentForm;
