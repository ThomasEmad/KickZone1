import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  validateUsername,
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  validateRequired
} from '../../utils/validators';
import '../../styles/components/RegisterForm.css';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    user_type: 'player',
    phone_number: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Real-time validation for individual fields
  const validateField = (name, value) => {
    switch (name) {
      case 'username':
        if (!value.trim()) {
          return 'Username is required';
        }
        if (!validateUsername(value)) {
          return 'Username must be 3-20 characters, alphanumeric and underscores only';
        }
        return '';
      case 'email':
        if (!value.trim()) {
          return 'Email is required';
        }
        if (!validateEmail(value)) {
          return 'Please enter a valid email address';
        }
        return '';
      case 'password':
        if (!value) {
          return 'Password is required';
        }
        if (!validatePassword(value)) {
          return 'Password must be at least 8 characters long and include uppercase, lowercase, and numbers';
        }
        return '';
      case 'password_confirm':
        if (!value) {
          return 'Please confirm your password';
        }
        if (!validatePassword(value)) {
          return 'Password must be at least 8 characters long and include uppercase, lowercase, and numbers';
        }
        if (value !== formData.password) {
          return 'Passwords do not match';
        }
        return '';
      case 'first_name':
        if (!value.trim()) {
          return 'First name is required';
        }
        if (!validateName(value)) {
          return 'First name must be 2-50 characters, letters, spaces, hyphens and apostrophes only';
        }
        return '';
      case 'last_name':
        if (!value.trim()) {
          return 'Last name is required';
        }
        if (!validateName(value)) {
          return 'Last name must be 2-50 characters, letters, spaces, hyphens and apostrophes only';
        }
        return '';
      case 'phone_number':
        if (value && !validatePhone(value)) {
          return 'Please enter a valid phone number';
        }
        return '';
      default:
        return '';
    }
  };



  const isFormValid = () => {
    const fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name'];
    
    for (const field of fields) {
      const fieldError = validateField(field, formData[field]);
      if (fieldError) return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Form submitted!', formData);
    setError(null);
    
    // Final validation check
    const formValid = isFormValid();
    console.log('📋 Form valid:', formValid);
    console.log('📋 Validation errors:', validationErrors);
    
    if (!formValid) {
      console.log('❌ Form validation failed');
      setError({
        type: 'validation',
        message: 'Please fix the validation errors below',
        code: 'FORM_VALIDATION_ERROR',
        details: Object.entries(validationErrors)
          .filter(([field, error]) => error)
          .map(([field, error]) => ({ field, message: error }))
      });
      return;
    }
    
    console.log('✅ Form validation passed, calling register...');
    setLoading(true);

    try {
      const result = await register(formData);
      console.log('📡 Register result:', result);
      if (result.success) {
        console.log('✅ Registration successful!');
        navigate('/');
      } else {
        console.log('❌ Registration failed:', result.error);
        // Parse the error response from backend
        const errorData = parseBackendError(result.error || result);
        setError(errorData);
      }
    } catch (err) {
      console.log('💥 Registration error:', err);
      // Handle network or unexpected errors
      const errorData = parseNetworkError(err);
      setError(errorData);
    } finally {
      setLoading(false);
    }
  };

  // Parse backend API errors with detailed, user-friendly messages
  const parseBackendError = (errorResponse) => {
    if (errorResponse.response && errorResponse.response.data) {
      const data = errorResponse.response.data;
      
      // Handle Django REST framework error format
      if (data.error) {
        const errorCode = data.error.code;
        const field = data.error.field;
        let userFriendlyMessage = data.error.message;
        let detailedGuidance = '';
        
        // Provide specific guidance based on error type
        switch (errorCode) {
          case 'USERNAME_TAKEN':
            userFriendlyMessage = 'This username is already taken. Please choose a different one.';
            detailedGuidance = 'Try adding numbers, underscores, or modifying the username slightly. You can also check if the username is available by typing it in the field.';
            break;
          case 'EMAIL_TAKEN':
            userFriendlyMessage = 'This email address is already registered. Please use a different email or try logging in.';
            detailedGuidance = 'If you already have an account with this email, click the "Login" link below. If you forgot your password, use the password reset feature.';
            break;
          case 'INVALID_EMAIL':
            userFriendlyMessage = 'The email address format is invalid.';
            detailedGuidance = 'Please enter a valid email address like user@example.com. Make sure it includes @ symbol and a domain name.';
            break;
          case 'WEAK_PASSWORD':
            userFriendlyMessage = 'Password does not meet security requirements.';
            detailedGuidance = 'Your password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters.';
            break;
          case 'INVALID_PHONE':
            userFriendlyMessage = 'The phone number format is invalid.';
            detailedGuidance = 'Please enter a valid phone number. Include country code if applicable (e.g., +1234567890).';
            break;
          case 'ACCOUNT_DISABLED':
            userFriendlyMessage = 'Account creation is currently disabled.';
            detailedGuidance = 'Please try again later or contact support if the issue persists.';
            break;
          case 'REGISTRATION_LIMIT_EXCEEDED':
            userFriendlyMessage = 'Too many registration attempts. Please wait before trying again.';
            detailedGuidance = 'This helps prevent spam and abuse. Please wait a few minutes before attempting to register again.';
            break;
          default:
            // Keep original message but add context
            if (field) {
              userFriendlyMessage = `There's an issue with your ${field}: ${data.error.message}`;
            }
        }
        
        return {
          type: getErrorType(errorCode),
          code: errorCode,
          message: userFriendlyMessage,
          field: field,
          details: data.error.details || (detailedGuidance ? [{ field: field || 'general', message: detailedGuidance }] : []),
          retry_after: data.error.retry_after
        };
      }
      
      // Handle field validation errors with enhanced messages
      if (data.username || data.email || data.password || data.phone_number || data.first_name || data.last_name) {
        const fieldErrors = [];
        Object.entries(data).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach(msg => {
              let enhancedMessage = msg;
              
              // Enhance common validation messages
              switch (field) {
                case 'username':
                  if (msg.includes('already exists')) {
                    enhancedMessage = 'This username is already taken. Please choose a different username.';
                  } else if (msg.includes('unique')) {
                    enhancedMessage = 'Username must be unique. Please try a different username.';
                  }
                  break;
                case 'email':
                  if (msg.includes('already exists')) {
                    enhancedMessage = 'This email address is already registered. Please use a different email or try logging in.';
                  } else if (msg.includes('unique')) {
                    enhancedMessage = 'Email address must be unique. Please use a different email address.';
                  } else if (msg.includes('valid')) {
                    enhancedMessage = 'Please enter a valid email address (e.g., user@example.com).';
                  }
                  break;
                case 'password':
                  if (msg.includes('weak')) {
                    enhancedMessage = 'Password is too weak. Please use a stronger password with mixed case, numbers, and symbols.';
                  } else if (msg.includes('short')) {
                    enhancedMessage = 'Password is too short. Please use at least 8 characters.';
                  }
                  break;
                case 'phone_number':
                  if (msg.includes('invalid')) {
                    enhancedMessage = 'Please enter a valid phone number with country code if applicable.';
                  }
                  break;
              }
              
              fieldErrors.push({ field, message: enhancedMessage });
            });
          }
        });
        
        return {
          type: 'validation',
          code: 'FIELD_VALIDATION_ERROR',
          message: 'Please fix the following errors to complete your registration:',
          details: fieldErrors
        };
      }
    }
    
    // Fallback for unknown error format
    return {
      type: 'validation',
      code: 'REGISTRATION_ERROR',
      message: 'Registration failed. Please check your information and try again.',
      details: [{
        field: 'general',
        message: 'If the problem persists, please try refreshing the page or contact support for assistance.'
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

  // Determine error type based on error code with registration-specific codes
  const getErrorType = (errorCode) => {
    const errorTypeMap = {
      'VALIDATION_ERROR': 'validation',
      'SECURITY_VIOLATION': 'security',
      'BUSINESS_RULE_VIOLATION': 'business',
      'RATE_LIMIT_EXCEEDED': 'rateLimit',
      'PERMISSION_DENIED': 'permission',
      'AUTHENTICATION_REQUIRED': 'security',
      // Registration-specific error codes
      'USERNAME_TAKEN': 'validation',
      'EMAIL_TAKEN': 'validation',
      'INVALID_EMAIL': 'validation',
      'WEAK_PASSWORD': 'validation',
      'INVALID_PHONE': 'validation',
      'ACCOUNT_DISABLED': 'security',
      'REGISTRATION_LIMIT_EXCEEDED': 'rateLimit',
      'INVALID_CREDENTIALS': 'validation',
      'EMAIL_VERIFICATION_REQUIRED': 'security',
      'REGISTRATION_CLOSED': 'business'
    };
    
    return errorTypeMap[errorCode] || 'validation';
  };

  // Clear error when user starts typing
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear main error when user starts typing
    if (error) setError(null);
    
    // Real-time validation
    const fieldError = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
    
    // Special handling for password confirmation
    if (name === 'password' && formData.password_confirm) {
      const confirmError = validateField('password_confirm', formData.password_confirm);
      setValidationErrors(prev => ({
        ...prev,
        password_confirm: confirmError
      }));
    }
  };

  return (
    <div className="register-form">
      <h2>Join KickZone</h2>
      
      {error && (
        <div className="error-message">
          <strong>{error.message || 'Registration failed. Please check your information.'}</strong>
          
          {error.details && error.details.length > 0 && (
            <div>
              {error.details.map((detail, index) => (
                <div key={index}>
                  {detail.field && detail.field !== 'general' && (
                    <span className="field-error-label">{detail.field}: </span>
                  )}
                  <span className="field-error-message">{detail.message}</span>
                </div>
              ))}
            </div>
          )}
          
          {error.retry_after && (
            <div className="retry-info">
              You can retry after {error.retry_after} seconds
            </div>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={validationErrors.first_name ? 'error' : ''}
              required
            />
            {validationErrors.first_name && (
              <span className="field-error">{validationErrors.first_name}</span>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className={validationErrors.last_name ? 'error' : ''}
              required
            />
            {validationErrors.last_name && (
              <span className="field-error">{validationErrors.last_name}</span>
            )}
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={validationErrors.username ? 'error' : ''}
            required
          />
          {validationErrors.username && (
            <span className="field-error">{validationErrors.username}</span>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={validationErrors.email ? 'error' : ''}
            required
          />
          {validationErrors.email && (
            <span className="field-error">{validationErrors.email}</span>
          )}
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={validationErrors.password ? 'error' : ''}
              required
            />
            {validationErrors.password && (
              <span className="field-error">{validationErrors.password}</span>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="password_confirm"
              name="password_confirm"
              value={formData.password_confirm}
              onChange={handleChange}
              className={validationErrors.password_confirm ? 'error' : ''}
              required
            />
            {validationErrors.password_confirm && (
              <span className="field-error">{validationErrors.password_confirm}</span>
            )}
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="user_type">Account Type</label>
          <select
            id="user_type"
            name="user_type"
            value={formData.user_type}
            onChange={handleChange}
          >
            <option value="player">Player</option>
            <option value="owner">Pitch Owner</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="phone_number">Phone Number (Optional)</label>
          <input
            type="tel"
            id="phone_number"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            className={validationErrors.phone_number ? 'error' : ''}
          />
          {validationErrors.phone_number && (
            <span className="field-error">{validationErrors.phone_number}</span>
          )}
        </div>
        
        <button
          type="submit"
          className="btn-register"
          disabled={loading || !isFormValid()}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;
