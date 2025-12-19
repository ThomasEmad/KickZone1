import React from 'react';
import { promotionService } from '../../services/promotionService';
import { useAuth } from '../../context/AuthContext';
import './PromotionCard.css';

const PromotionCard = ({ promotion }) => {
  const { isAuthenticated } = useAuth();
  
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleUsePromotion = async () => {
    // In a real implementation, you would show a modal to select a booking
    // For this example, we'll just show an alert
    alert('Please go to your booking page to apply this promotion code.');
  };

  return (
    <div className="promotion-card">
      <div className="promotion-card-header">
        <h3>{promotion.code}</h3>
        <span className="discount-badge">{promotion.discount_percentage}% OFF</span>
      </div>
      
      <div className="promotion-card-content">
        <p className="promotion-description">
          {promotion.description || 'No description available.'}
        </p>
        
        <div className="promotion-details">
          <div className="promotion-detail">
            <span className="detail-label">Valid From:</span>
            <span className="detail-value">{formatDate(promotion.valid_from)}</span>
          </div>
          
          <div className="promotion-detail">
            <span className="detail-label">Valid Until:</span>
            <span className="detail-value">{formatDate(promotion.valid_until)}</span>
          </div>
          
          {promotion.max_uses && (
            <div className="promotion-detail">
              <span className="detail-label">Uses:</span>
              <span className="detail-value">{promotion.current_uses} / {promotion.max_uses}</span>
            </div>
          )}
        </div>
        
        {isAuthenticated && promotion.is_valid && (
          <button 
            className="use-promotion-button"
            onClick={handleUsePromotion}
          >
            Use Promotion
          </button>
        )}
        
        {!promotion.is_valid && (
          <p className="promotion-expired">
            This promotion has expired or reached its usage limit.
          </p>
        )}
      </div>
    </div>
  );
};

export default PromotionCard;
