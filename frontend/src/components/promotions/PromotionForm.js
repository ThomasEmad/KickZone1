import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { promotionService } from '../../services/promotionService';
import { useAuth } from '../../context/AuthContext';
import EnhancedErrorDisplay from '../common/EnhancedErrorDisplay';
import {
  validateRequired,
  validateTitle,
  validateDescription,
  validateDiscountPercentage,
  validateMaxUses,
  validateDate,
  validateDateRange
} from '../../utils/validators';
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
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (error) setError(null);
    
    // Real-time validation
    const fieldError = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
  };

  // Real-time validation for individual fields
  const validateField = (name, value) => {
    switch (name) {
      case 'code':
        if (!value.trim()) {
          return 'Promotion code is required';
        }
        if (!/^[A-Za-z0-9_-]{3,20}$/.test(value)) {
          return 'Code must be 3-20 characters, alphanumeric, hyphens and underscores only';
        }
        return '';
      case 'description':
        if (value && value.length > 500) {
          return 'Description must be no more than 500 characters';
        }
        return '';
      case 'discount_percentage':
        if (!value) {
          return 'Discount percentage is required';
        }
        if (!validateDiscountPercentage(value)) {
          return 'Discount must be between 1 and 100 percent';
        }
        return '';
      case 'max_uses':
        if (value && !validateMaxUses(value)) {
          return 'Max uses must be a positive integer';
        }
        return '';
      case 'valid_from':
        if (!value) {
          return 'Valid from date is required';
        }
        return '';
      case 'valid_until':
        if (!value) {
          return 'Valid until date is required';
        }
        if (formData.valid_from && !validateDateRange(formData.valid_from, value)) {
          return 'Valid until date must be after valid from date';
        }
        return '';
      default:
        return '';
    }
  };

  const isFormValid = () => {
    const fields = ['code', 'discount_percentage', 'valid_from', 'valid_until'];
    
    for (const field of fields) {
      const fieldError = validateField(field, formData[field]);
      if (fieldError) return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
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
      setLoading(false);
      return;
    }

    try {
      const result = await promotionService.createPromotion(formData);
      if (result.success) {
        navigate('/promotions');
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
      setLoading(false);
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
      if (data.code || data.description || data.discount_percentage || data.max_uses || data.valid_from || data.valid_until) {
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
      code: 'PROMOTION_ERROR',
      message: 'Failed to create promotion. Please try again.',
      details: [{
        field: 'general',
        message: 'Unable to create promotion'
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
      'PROMOTION_CODE_EXISTS': 'validation',
      'INVALID_DATE_RANGE': 'validation'
    };
    
    return errorTypeMap[errorCode] || 'validation';
  };

  return (
    <div className="promotion-form">
      <h2>Create Promotion</h2>
      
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
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="code">Promotion Code</label>
          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            className={validationErrors.code ? 'error' : ''}
            required
          />
          {validationErrors.code && (
            <span className="field-error">{validationErrors.code}</span>
          )}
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
