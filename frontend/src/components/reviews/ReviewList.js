import React from 'react';
import ReviewCard from './ReviewCard';
import '../../styles/components/ReviewList.css';

const ReviewList = ({ reviews }) => {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="review-list-empty">
        <p>No reviews yet. Be the first to review this pitch!</p>
      </div>
    );
  }

  return (
    <div className="review-list">
      {reviews.map(review => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </div>
  );
};

export default ReviewList;
