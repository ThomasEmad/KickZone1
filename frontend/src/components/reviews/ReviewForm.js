import React, { useState } from 'react';
import { reviewService } from '../../services/reviewService';
import '../../styles/components/ReviewForm.css';

const ReviewForm = ({ pitchId, onReviewSubmit }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const reviewData = {
        pitch_id: pitchId,
        rating,
        comment,
      };

      const result = await reviewService.createReview(reviewData);
      if (result.success) {
        // Reset form
        setRating(5);
        setComment('');
        
        if (onReviewSubmit) {
          onReviewSubmit(result.data);
        }
      } else {
        setError(result.error || 'Failed to submit review');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (selectedRating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          className={`star-button ${i <= selectedRating ? 'selected' : ''}`}
          onClick={() => setRating(i)}
        >
          ★
        </button>
      );
    }
    return stars;
  };

  return (
    <div className="review-form">
      <h3>Leave a Review</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Rating</label>
          <div className="rating-selector">
            {renderStars(rating)}
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="comment">Comment (Optional)</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows="4"
            placeholder="Share your experience with this pitch..."
          />
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
