import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/components/PitchCard.css';

const PitchCard = ({ pitch }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const getSurfaceTypeLabel = (surfaceType) => {
    const surfaceTypes = {
      'turf': 'Artificial Turf',
      'grass': 'Natural Grass',
      'indoor': 'Indoor',
      'other': 'Other',
    };
    return surfaceTypes[surfaceType] || surfaceType;
  };

  return (
    <div className="pitch-card">
      <div className="pitch-card-image">
        {pitch.image ? (
          <img src={pitch.image} alt={pitch.name} />
        ) : (
          <div className="pitch-card-no-image">No Image</div>
        )}
      </div>
      
      <div className="pitch-card-content">
        <h3 className="pitch-card-name">{pitch.name}</h3>
        <p className="pitch-card-location">{pitch.location}</p>
        
        <div className="pitch-card-details">
          <div className="pitch-card-detail">
            <span className="detail-label">Surface:</span>
            <span className="detail-value">{getSurfaceTypeLabel(pitch.surface_type)}</span>
          </div>
          
          {pitch.size && (
            <div className="pitch-card-detail">
              <span className="detail-label">Size:</span>
              <span className="detail-value">{pitch.size}</span>
            </div>
          )}
          
          <div className="pitch-card-detail">
            <span className="detail-label">Price:</span>
            <span className="detail-value">{formatPrice(pitch.price_per_hour)}/hour</span>
          </div>
          
          {pitch.average_rating > 0 && (
            <div className="pitch-card-detail">
              <span className="detail-label">Rating:</span>
              <span className="detail-value">
                {pitch.average_rating.toFixed(1)} / 5
              </span>
            </div>
          )}
        </div>
        
        <Link to={`/pitches/${pitch.id}`} className="pitch-card-link">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default PitchCard;
