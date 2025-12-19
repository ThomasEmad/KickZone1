import React, { useState, useEffect } from 'react';
import { promotionService } from '../../services/promotionService';
import PromotionCard from './PromotionCard';
import Loading from '../common/Loading';
import './PromotionList.css';

const PromotionList = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const result = await promotionService.getPromotions();
        if (result.success) {
          setPromotions(result.data.results || result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch promotions. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="promotion-list">
      <div className="promotion-list-header">
        <h1>Available Promotions</h1>
      </div>
      
      {promotions.length === 0 ? (
        <div className="no-promotions">
          <p>No promotions available at the moment.</p>
        </div>
      ) : (
        <div className="promotion-cards">
          {promotions.map(promotion => (
            <PromotionCard key={promotion.id} promotion={promotion} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PromotionList;
