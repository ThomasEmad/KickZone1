export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^\+?[1-9]\d{1,14}$/;
  return re.test(phone.replace(/\s/g, ''));
};

export const validatePassword = (password) => {
  // Password must be at least 8 characters long and contain:
  // - At least one uppercase letter
  // - At least one lowercase letter
  // - At least one number
  if (!password || password.length < 8) {
    return false;
  }
  
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  
  return hasUpperCase && hasLowerCase && hasNumbers;
};

export const validateRequired = (value) => {
  return value && value.trim() !== '';
};

export const validateNumber = (value, min = null, max = null) => {
  const num = Number(value);
  if (isNaN(num)) return false;
  
  if (min !== null && num < min) return false;
  if (max !== null && num > max) return false;
  
  return true;
};

export const validateDate = (dateString) => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

export const validateTime = (timeString) => {
  const re = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return re.test(timeString);
};

export const validateRating = (rating) => {
  const num = Number(rating);
  return !isNaN(num) && num >= 1 && num <= 5;
};

export const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

export const validatePositiveNumber = (value) => {
  const num = Number(value);
  return !isNaN(num) && num > 0;
};

export const validateNonNegativeNumber = (value) => {
  const num = Number(value);
  return !isNaN(num) && num >= 0;
};

export const validateInteger = (value) => {
  const num = Number(value);
  return !isNaN(num) && Number.isInteger(num);
};

export const validatePositiveInteger = (value) => {
  return validateInteger(value) && validatePositiveNumber(value);
};

export const validateNonNegativeInteger = (value) => {
  return validateInteger(value) && validateNonNegativeNumber(value);
};

export const validateDecimal = (value, decimalPlaces = 2) => {
  const num = Number(value);
  if (isNaN(num)) return false;
  
  const decimalPart = num.toString().split('.')[1];
  return !decimalPart || decimalPart.length <= decimalPlaces;
};

export const validatePositiveDecimal = (value, decimalPlaces = 2) => {
  return validateDecimal(value, decimalPlaces) && validatePositiveNumber(value);
};

export const validateNonNegativeDecimal = (value, decimalPlaces = 2) => {
  return validateDecimal(value, decimalPlaces) && validateNonNegativeNumber(value);
};

export const validateUsername = (username) => {
  // Username must be 3-20 characters, alphanumeric and underscores only
  const re = /^[a-zA-Z0-9_]{3,20}$/;
  return re.test(username);
};

export const validateName = (name) => {
  // Name must be 2-50 characters, letters, spaces, hyphens and apostrophes only
  const re = /^[a-zA-Z\s'-]{2,50}$/;
  return re.test(name);
};

export const validateDescription = (description, maxLength = 500) => {
  return description.length <= maxLength;
};

export const validateTitle = (title, minLength = 3, maxLength = 100) => {
  return title.length >= minLength && title.length <= maxLength;
};

// Credit Card Validation
export const validateCreditCard = (cardNumber) => {
  const cleanNumber = cardNumber.replace(/\s/g, '');
  const re = /^\d{13,19}$/;
  if (!re.test(cleanNumber)) return false;
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i), 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
};

// Expiry Date Validation (MM/YY format)
export const validateExpiryDate = (expiryDate) => {
  const re = /^(0[1-9]|1[0-2])\/\d{2}$/;
  if (!re.test(expiryDate)) return false;
  
  const [month, year] = expiryDate.split('/').map(num => parseInt(num, 10));
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear() % 100;
  const currentMonth = currentDate.getMonth() + 1;
  
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  
  return true;
};

// CVV Validation
export const validateCVV = (cvv) => {
  const re = /^\d{3,4}$/;
  return re.test(cvv);
};

// Cardholder Name Validation
export const validateCardholderName = (name) => {
  const re = /^[a-zA-Z\s'-]{2,50}$/;
  return re.test(name.trim());
};

// Date Range Validation
export const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return start < end;
};

// Future Date Validation
export const validateFutureDate = (dateString) => {
  const inputDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate >= today;
};

// Time Validation
export const validateTimeRange = (startTime, endTime) => {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const startTotal = startHour * 60 + startMinute;
  const endTotal = endHour * 60 + endMinute;
  
  return startTotal < endTotal;
};

// Discount Percentage Validation
export const validateDiscountPercentage = (percentage) => {
  const num = Number(percentage);
  return !isNaN(num) && num >= 1 && num <= 100;
};

// Max Uses Validation
export const validateMaxUses = (maxUses) => {
  if (!maxUses || maxUses === '') return true; // Optional field
  const num = Number(maxUses);
  return !isNaN(num) && num > 0 && Number.isInteger(num);
};

// Message Content Validation
export const validateMessageContent = (content, minLength = 1, maxLength = 1000) => {
  const trimmed = content.trim();
  return trimmed.length >= minLength && trimmed.length <= maxLength;
};

// Team Name Validation
export const validateTeamName = (name) => {
  const re = /^[a-zA-Z0-9\s'-]{2,50}$/;
  return re.test(name.trim());
};

// Contact Email Validation
export const validateContactEmail = (email) => {
  if (!email) return true; // Optional field
  return validateEmail(email);
};

// Contact Phone Validation
export const validateContactPhone = (phone) => {
  if (!phone) return true; // Optional field
  return validatePhone(phone);
};

// Profile Fields Validation
export const validateProfileField = (fieldName, value) => {
  switch (fieldName) {
    case 'first_name':
    case 'last_name':
      return validateName(value);
    case 'email':
      return validateEmail(value);
    case 'phone_number':
      return !value || validatePhone(value); // Optional but valid if provided
    case 'Position':
      const validPositions = ['', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Winger', 'Striker'];
      return validPositions.includes(value);
    case 'Skill_Level':
      const level = Number(value);
      return !isNaN(level) && level >= 1 && level <= 100;
    default:
      return true;
  }
};

// Booking Validation
export const validateBooking = (bookingData) => {
  const errors = {};
  
  if (!bookingData.date) {
    errors.date = 'Date is required';
  } else if (!validateFutureDate(bookingData.date)) {
    errors.date = 'Date must be in the future';
  }
  
  if (!bookingData.start_time) {
    errors.start_time = 'Start time is required';
  } else if (!validateTime(bookingData.start_time)) {
    errors.start_time = 'Invalid time format';
  }
  
  if (!bookingData.duration || bookingData.duration < 0.5) {
    errors.duration = 'Duration must be at least 0.5 hours';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Form Validation Helper
export const validateForm = (formData, validationRules) => {
  const errors = {};
  let isValid = true;
  
  Object.keys(validationRules).forEach(field => {
    const rules = validationRules[field];
    const value = formData[field];
    
    // Required check
    if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      errors[field] = `${rules.label || field} is required`;
      isValid = false;
      return;
    }
    
    // Skip other validations if field is empty and not required
    if (!value && !rules.required) return;
    
    // Custom validation
    if (rules.validator) {
      const isFieldValid = rules.validator(value);
      if (!isFieldValid) {
        errors[field] = rules.message || `${rules.label || field} is invalid`;
        isValid = false;
      }
    }
    
    // Min/Max length for strings
    if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
      errors[field] = `${rules.label || field} must be at least ${rules.minLength} characters`;
      isValid = false;
    }
    
    if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
      errors[field] = `${rules.label || field} must be no more than ${rules.maxLength} characters`;
      isValid = false;
    }
    
    // Min/Max for numbers
    if (rules.min !== undefined && typeof value === 'number' && value < rules.min) {
      errors[field] = `${rules.label || field} must be at least ${rules.min}`;
      isValid = false;
    }
    
    if (rules.max !== undefined && typeof value === 'number' && value > rules.max) {
      errors[field] = `${rules.label || field} must be no more than ${rules.max}`;
      isValid = false;
    }
  });
  
  return {
    isValid,
    errors
  };
};
