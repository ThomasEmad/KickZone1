export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^\+?[1-9]\d{1,14}$/;
  return re.test(phone.replace(/\s/g, ''));
};

export const validatePassword = (password) => {
  // Password must be at least 8 characters long
  return password.length >= 8;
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
