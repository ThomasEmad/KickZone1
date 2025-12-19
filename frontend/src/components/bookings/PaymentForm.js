import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { paymentService } from '../../services/paymentService';
import Loading from '../common/Loading';
import '../../styles/components/PaymentForm.css';

const PaymentForm = ({ bookingId, onPaymentSuccess }) => {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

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

    try {
      const result = await paymentService.processPayment(booking.payment.id, {
        payment_method: paymentMethod,
      });

      if (result.success) {
        if (onPaymentSuccess) {
          onPaymentSuccess();
        }
      } else {
        setSubmitError(result.error);
      }
    } catch (err) {
      setSubmitError('Failed to process payment. Please try again later.');
    } finally {
      setSubmitting(false);
    }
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
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="expiry_date">Expiry Date</label>
                <input
                  type="text"
                  id="expiry_date"
                  placeholder="MM/YY"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="cvv">CVV</label>
                <input
                  type="text"
                  id="cvv"
                  placeholder="123"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="cardholder_name">Cardholder Name</label>
              <input
                type="text"
                id="cardholder_name"
                placeholder="John Doe"
                required
              />
            </div>
          </div>
        )}

        {paymentMethod === 'paypal' && (
          <div className="paypal-details">
            <p>You will be redirected to PayPal to complete your payment.</p>
          </div>
        )}

        {submitError && (
          <div className="error-message">{submitError}</div>
        )}

        <button
          type="submit"
          className="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Processing Payment...' : `Pay ${formatPrice(booking.total_price)}`}
        </button>
      </form>
    </div>
  );
};

export default PaymentForm;
