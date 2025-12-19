import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { pitchService } from '../../services/pitchService';
import { bookingService } from '../../services/bookingService';
import { reviewService } from '../../services/reviewService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../common/Loading';
import BookingForm from '../bookings/BookingForm';
import ReviewList from '../reviews/ReviewList';
import ReviewForm from '../reviews/ReviewForm';
import '../../styles/components/PitchDetail.css';

const PitchDetail = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [pitch, setPitch] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('details');
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    const fetchPitch = async () => {
      try {
        const result = await pitchService.getPitch(id);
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

    const fetchReviews = async () => {
      try {
        const result = await reviewService.getReviews({ pitch_id: id });
        if (result.success) {
          setReviews(result.data.results || result.data);
        }
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      }
    };

    fetchPitch();
    fetchReviews();
  }, [id]);

  const handleBookingSuccess = (booking) => {
    setActiveTab('bookings');
  };

  const handleReviewSubmit = (review) => {
    setReviews([review, ...reviews]);
  };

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

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!pitch) {
    return <div className="error-message">Pitch not found</div>;
  }

  return (
    <div className="pitch-detail">
      <div className="pitch-detail-header">
        <div className="pitch-detail-image">
          {pitch.image ? (
            <img src={pitch.image} alt={pitch.name} />
          ) : (
            <div className="pitch-detail-no-image">No Image</div>
          )}
        </div>
        
        <div className="pitch-detail-info">
          <h1>{pitch.name}</h1>
          <p className="pitch-location">{pitch.location}</p>
          
          <div className="pitch-details">
            <div className="pitch-detail-item">
              <span className="detail-label">Surface Type:</span>
              <span className="detail-value">{getSurfaceTypeLabel(pitch.surface_type)}</span>
            </div>
            
            {pitch.size && (
              <div className="pitch-detail-item">
                <span className="detail-label">Size:</span>
                <span className="detail-value">{pitch.size}</span>
              </div>
            )}
            
            <div className="pitch-detail-item">
              <span className="detail-label">Price:</span>
              <span className="detail-value">{formatPrice(pitch.price_per_hour)}/hour</span>
            </div>
            
            {pitch.average_rating > 0 && (
              <div className="pitch-detail-item">
                <span className="detail-label">Rating:</span>
                <span className="detail-value">
                  {pitch.average_rating.toFixed(1)} / 5 ({reviews.length} reviews)
                </span>
              </div>
            )}
          </div>
          
          {isAuthenticated && (
            <button 
              className="book-now-button"
              onClick={() => setShowBookingForm(true)}
            >
              Book Now
            </button>
          )}
        </div>
      </div>
      
      <div className="pitch-detail-tabs">
        <button 
          className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Details
        </button>
        
        <button 
          className={`tab-button ${activeTab === 'availability' ? 'active' : ''}`}
          onClick={() => setActiveTab('availability')}
        >
          Availability
        </button>
        
        <button 
          className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Reviews
        </button>
      </div>
      
      <div className="pitch-detail-content">
        {activeTab === 'details' && (
          <div className="pitch-details-content">
            <h2>About This Pitch</h2>
            <p>{pitch.description || 'No description available.'}</p>
            
            <h2>Owner Information</h2>
            <p>{pitch.owner.first_name} {pitch.owner.last_name}</p>
          </div>
        )}
        
        {activeTab === 'availability' && (
          <div className="pitch-availability-content">
            <h2>Pitch Availability</h2>
            <p>Check the availability calendar to see when this pitch is available for booking.</p>
            
            {isAuthenticated && (
              <button 
                className="check-availability-button"
                onClick={() => setShowBookingForm(true)}
              >
                Check Availability & Book
              </button>
            )}
          </div>
        )}
        
        {activeTab === 'reviews' && (
          <div className="pitch-reviews-content">
            <h2>Reviews</h2>
            
            {isAuthenticated && (
              <ReviewForm 
                pitchId={pitch.id} 
                onReviewSubmit={handleReviewSubmit}
              />
            )}
            
            <ReviewList reviews={reviews} />
          </div>
        )}
      </div>
      
      {showBookingForm && (
        <div className="modal">
          <div className="modal-content">
            <span 
              className="close-button"
              onClick={() => setShowBookingForm(false)}
            >
              &times;
            </span>
            <BookingForm 
              pitchId={pitch.id} 
              onBookingSuccess={handleBookingSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PitchDetail;
