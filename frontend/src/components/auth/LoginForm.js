import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import EnhancedErrorDisplay from '../common/EnhancedErrorDisplay';
import { validateUsername, validatePassword } from '../../utils/validators';
import '../../styles/components/LoginForm.css';

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Real-time validation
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
      case 'password':
        if (!value) {
          return 'Password is required';
        }
        if (!validatePassword(value)) {
          return 'Password must be at least 8 characters long';
        }
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'username') {
      setUsername(value);
    } else if (name === 'password') {
      setPassword(value);
    }
    
    // Clear main error when user starts typing
    if (error) setError(null);
    
    // Real-time validation
    const fieldError = validateField(name, value);
    setValidationErrors(prev => ({
      ...prev,
      [name]: fieldError
    }));
  };

  const isFormValid = () => {
    const usernameError = validateField('username', username);
    const passwordError = validateField('password', password);
    
    return !usernameError && !passwordError && username.trim() && password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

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
      const result = await login(username, password);
      if (result.success) {
        navigate('/');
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
      if (data.username || data.password) {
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
      code: 'LOGIN_ERROR',
      message: 'Login failed. Please check your credentials and try again.',
      details: [{
        field: 'general',
        message: 'Invalid username or password'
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
      'INVALID_CREDENTIALS': 'validation'
    };
    
    return errorTypeMap[errorCode] || 'validation';
  };

  return (
    <div className="login-form">
      <h2>Login to KickZone</h2>
      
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
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            value={username}
            onChange={handleChange}
            className={validationErrors.username ? 'error' : ''}
            required
          />
          {validationErrors.username && (
            <span className="field-error">{validationErrors.username}</span>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={password}
            onChange={handleChange}
            className={validationErrors.password ? 'error' : ''}
            required
          />
          {validationErrors.password && (
            <span className="field-error">{validationErrors.password}</span>
          )}
        </div>
        
        <button
          type="submit"
          className="btn-login"
          disabled={loading || !isFormValid()}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
