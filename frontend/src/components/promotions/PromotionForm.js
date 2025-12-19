import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { promotionService } from '../../services/promotionService';
import { useAuth } from '../../context/AuthContext';
import './PromotionForm.css';

const PromotionForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_percentage: 10,
    max_uses: '',
    valid_from: '',
    valid_until: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await promotionService.createPromotion(formData);
      if (result.success) {
        navigate('/promotions');
      } else {
        setError(result.error || 'Failed to create promotion');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="promotion-form">
      <h2>Create Promotion</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="code">Promotion Code</label>
          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="discount_percentage">Discount Percentage (%)</label>
            <input
              type="number"
              id="discount_percentage"
              name="discount_percentage"
              value={formData.discount_percentage}
              onChange={handleChange}
              min="1"
              max="100"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="max_uses">Max Uses</label>
            <input
              type="number"
              id="max_uses"
              name="max_uses"
              value={formData.max_uses}
              onChange={handleChange}
              min="1"
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="valid_from">Valid From</label>
            <input
              type="datetime-local"
              id="valid_from"
              name="valid_from"
              value={formData.valid_from}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="valid_until">Valid Until</label>
            <input
              type="datetime-local"
              id="valid_until"
              name="valid_until"
              value={formData.valid_until}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={loading}
        >
          {loading ? 'Creating Promotion...' : 'Create Promotion'}
        </button>
      </form>
    </div>
  );
};

export default PromotionForm;
