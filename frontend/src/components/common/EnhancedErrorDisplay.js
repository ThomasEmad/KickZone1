/**
 * Enhanced Error Display Component
 * Provides comprehensive error messaging with detailed explanations,
 * actionable guidance, and consistent formatting across the application.
 */

import React from 'react';
import { AlertCircle, Info, Shield, Clock, CheckCircle, XCircle } from 'lucide-react';

const EnhancedErrorDisplay = ({ 
  error, 
  type = 'validation', 
  showIcon = true, 
  showDetails = true,
  className = '',
  onDismiss = null,
  retryAction = null
}) => {
  if (!error) return null;

  const getErrorConfig = () => {
    const config = {
      validation: {
        icon: AlertCircle,
        iconColor: 'text-orange-500',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        title: 'Validation Error',
        defaultMessage: 'Please check your input and try again.'
      },
      security: {
        icon: Shield,
        iconColor: 'text-red-500',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        title: 'Security Warning',
        defaultMessage: 'Access denied due to security policy.'
      },
      network: {
        icon: XCircle,
        iconColor: 'text-red-500',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        title: 'Network Error',
        defaultMessage: 'Unable to connect to the server. Please check your internet connection.'
      },
      permission: {
        icon: Shield,
        iconColor: 'text-yellow-500',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        title: 'Permission Denied',
        defaultMessage: 'You do not have permission to perform this action.'
      },
      rateLimit: {
        icon: Clock,
        iconColor: 'text-blue-500',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        title: 'Rate Limit Exceeded',
        defaultMessage: 'Too many requests. Please wait before trying again.'
      },
      business: {
        icon: Info,
        iconColor: 'text-purple-500',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        title: 'Business Rule',
        defaultMessage: 'This action cannot be completed due to business rules.'
      },
      success: {
        icon: CheckCircle,
        iconColor: 'text-green-500',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        title: 'Success',
        defaultMessage: 'Operation completed successfully.'
      }
    };

    return config[type] || config.validation;
  };

  const config = getErrorConfig();
  const IconComponent = config.icon;

  // Parse error object to extract meaningful information
  const parseError = (error) => {
    if (typeof error === 'string') {
      return {
        code: 'UNKNOWN_ERROR',
        message: error,
        field: null,
        details: [],
        timestamp: new Date().toISOString()
      };
    }

    if (error.response && error.response.data) {
      const responseData = error.response.data;
      
      // Handle Django REST framework error format
      if (responseData.error) {
        return {
          code: responseData.error.code || 'API_ERROR',
          message: responseData.error.message || responseData.error.detail || config.defaultMessage,
          field: responseData.error.field,
          details: responseData.error.details || [],
          timestamp: responseData.error.timestamp || new Date().toISOString(),
          retry_after: responseData.error.retry_after
        };
      }
      
      // Handle field validation errors
      if (responseData.username || responseData.email || responseData.password) {
        const fieldErrors = [];
        Object.keys(responseData).forEach(field => {
          if (Array.isArray(responseData[field])) {
            responseData[field].forEach(msg => {
              fieldErrors.push({ field, message: msg });
            });
          }
        });
        
        return {
          code: 'FIELD_VALIDATION_ERROR',
          message: 'Please fix the following errors:',
          field: null,
          details: fieldErrors,
          timestamp: new Date().toISOString()
        };
      }
    }

    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      return {
        code: 'NETWORK_ERROR',
        message: 'Unable to connect to the server. Please check your internet connection.',
        field: null,
        details: [],
        timestamp: new Date().toISOString()
      };
    }

    // Default fallback
    return {
      code: error.code || 'UNKNOWN_ERROR',
      message: error.message || config.defaultMessage,
      field: error.field || null,
      details: error.details || [],
      timestamp: new Date().toISOString()
    };
  };

  const parsedError = parseError(error);

  const formatMessage = (message) => {
    // Split message by periods and add proper formatting
    const sentences = message.split(/[.!?]+/).filter(s => s.trim().length > 0);
    return sentences.map((sentence, index) => (
      <span key={index}>
        {sentence.trim()}
        {index < sentences.length - 1 ? '.' : ''}
        {index < sentences.length - 1 && <br />}
      </span>
    ));
  };

  const getDetailedGuidance = (errorCode, field) => {
    const guidance = {
      'VALIDATION_ERROR': {
        email: 'Please enter a valid email address (e.g., user@example.com)',
        username: 'Username must be 3-30 characters long and contain only letters, numbers, and underscores',
        password: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
        phone_number: 'Please enter a valid phone number with country code (e.g., +1234567890)',
        required_field: 'This field is required and cannot be empty',
        invalid_format: 'Please check the format of this field',
        value_too_short: 'This value is too short. Please enter more characters',
        value_too_long: 'This value is too long. Please shorten it',
        unique_constraint: 'This value already exists. Please choose a different one'
      },
      'SECURITY_VIOLATION': {
        default: 'Your request was blocked for security reasons. Please try again with valid data.',
        authentication_required: 'Please log in to access this feature.',
        permission_denied: 'Contact your administrator if you need access to this feature.',
        rate_limit_exceeded: 'Please wait a few minutes before trying again.',
        suspicious_activity: 'Unusual activity detected. Please contact support if you believe this is an error.'
      },
      'BUSINESS_RULE_VIOLATION': {
        booking_conflict: 'This time slot is no longer available. Please select a different time.',
        insufficient_permissions: 'You do not have the required permissions for this action.',
        resource_unavailable: 'The requested resource is currently unavailable.',
        operation_not_allowed: 'This operation is not allowed at this time.'
      }
    };

    if (field && guidance[errorCode] && guidance[errorCode][field]) {
      return guidance[errorCode][field];
    }
    
    if (guidance[errorCode] && guidance[errorCode].default) {
      return guidance[errorCode].default;
    }

    return null;
  };

  const guidance = getDetailedGuidance(parsedError.code, parsedError.field);
  const hasDetails = showDetails && (parsedError.details.length > 0 || guidance);

  return (
    <div className={`rounded-lg border p-4 ${config.bgColor} ${config.borderColor} ${className}`}>
      <div className="flex items-start space-x-3">
        {showIcon && (
          <IconComponent className={`h-5 w-5 ${config.iconColor} mt-0.5 flex-shrink-0`} />
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-medium ${config.iconColor}`}>
              {config.title}
            </h3>
            
            {onDismiss && (
              <button
                onClick={onDismiss}
                className={`ml-2 inline-flex rounded-md p-1.5 ${config.iconColor} hover:bg-white hover:bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent`}
              >
                <span className="sr-only">Dismiss</span>
                <XCircle className="h-4 w-4" />
              </button>
            )}
          </div>
          
          <div className="mt-2 text-sm text-gray-700">
            <p>{formatMessage(parsedError.message)}</p>
            
            {parsedError.field && (
              <p className="mt-1 text-xs text-gray-600">
                <strong>Field:</strong> {parsedError.field}
              </p>
            )}
          </div>

          {hasDetails && (
            <div className="mt-3 space-y-2">
              {guidance && (
                <div className="text-sm text-gray-600">
                  <strong className="text-gray-700">💡 Suggestion:</strong> {guidance}
                </div>
              )}
              
              {parsedError.details.length > 0 && (
                <div className="text-sm">
                  <strong className="text-gray-700">Details:</strong>
                  <ul className="mt-1 ml-4 list-disc space-y-1">
                    {parsedError.details.map((detail, index) => (
                      <li key={index} className="text-gray-600">
                        {typeof detail === 'object' && detail.field ? (
                          <span>
                            <strong>{detail.field}:</strong> {detail.message}
                          </span>
                        ) : (
                          detail
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {parsedError.retry_after && (
                <div className="text-sm text-gray-600">
                  <strong>⏰ Retry after:</strong> {parsedError.retry_after} seconds
                </div>
              )}
            </div>
          )}

          {retryAction && (
            <div className="mt-3">
              <button
                onClick={retryAction}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedErrorDisplay;