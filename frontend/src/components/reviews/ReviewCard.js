import React from 'react';
import '../../styles/components/ReviewCard.css';

const ReviewCard = ({ review }) => {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? 'star filled' : 'star'}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="reviewer-info">
          <h4>{review.player.first_name} {review.player.last_name}</h4>
          <div className="review-rating">
            {renderStars(review.rating)}
          </div>
        </div>
        <div className="review-date">
          {formatDate(review.created_at)}
        </div>
      </div>
      
      {review.comment && (
        <div className="review-comment">
          {review.comment}
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
