// Validation utility functions for the application

/**
 * Validates email format
 * @param {string} email - The email to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validateEmail = (email) => {
  if (!email || !email.trim()) {
    return { isValid: false, message: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email.trim())) {
    return { isValid: false, message: 'Please enter a valid email address' };
  }

  // Additional check for common typos
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  const domain = email.trim().split('@')[1]?.toLowerCase();
  
  if (domain && domain.includes('gmial')) {
    return { isValid: false, message: 'Did you mean gmail.com?' };
  }

  return { isValid: true, message: '' };
};

/**
 * Validates phone number format (Sri Lankan +94 format only - strict validation)
 * @param {string} phone - The phone number to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validatePhone = (phone) => {
  if (!phone || !phone.trim()) {
    return { isValid: false, message: 'Phone number is required' };
  }

  // Remove all spaces, dashes, and parentheses for validation
  const cleanedPhone = phone.replace(/[\s\-()]/g, '');

  // Check if it contains only digits and + at the start
  if (!/^\+\d+$/.test(cleanedPhone)) {
    return { isValid: false, message: 'Phone number must start with +94 and contain only digits' };
  }

  // Sri Lankan phone number - STRICT +94 format only
  // Must be: +94 followed by exactly 9 digits
  // Examples: +94771234567, +94112345678
  
  if (!cleanedPhone.startsWith('+94')) {
    return {
      isValid: false,
      message: 'Phone number must start with +94',
    };
  }

  // Must be exactly 12 characters total (+94 = 3 chars + 9 digits)
  if (cleanedPhone.length !== 12) {
    return {
      isValid: false,
      message: 'Phone number must be +94 followed by exactly 9 digits (e.g., +94771234567)',
    };
  }

  // Validate Sri Lankan phone number pattern after +94
  const sriLankanPhoneRegex = /^\+94[1-9][0-9]{8}$/;
  
  if (!sriLankanPhoneRegex.test(cleanedPhone)) {
    return {
      isValid: false,
      message: 'Invalid Sri Lankan phone number. Format: +94XXXXXXXXX (9 digits)',
    };
  }

  return { isValid: true, message: '' };
};

/**
 * Formats phone number for display
 * @param {string} phone - The phone number to format
 * @returns {string} - Formatted phone number
 */
export const formatPhone = (phone) => {
  if (!phone) return '';
  
  const cleaned = phone.replace(/[\s\-()]/g, '');
  
  // +94 format with spacing: +94 77 123 4567
  if (cleaned.startsWith('+94') && cleaned.length === 12) {
    return cleaned.replace(/(\+94)(\d{2})(\d{3})(\d{4})/, '$1 $2 $3 $4');
  }
  
  return phone;
};

/**
 * Validates and formats email
 * @param {string} email - The email to validate and format
 * @returns {object} - { isValid: boolean, message: string, formatted: string }
 */
export const validateAndFormatEmail = (email) => {
  const validation = validateEmail(email);
  return {
    ...validation,
    formatted: email ? email.trim().toLowerCase() : '',
  };
};

/**
 * Validates and formats phone
 * @param {string} phone - The phone to validate and format
 * @returns {object} - { isValid: boolean, message: string, formatted: string }
 */
export const validateAndFormatPhone = (phone) => {
  const validation = validatePhone(phone);
  return {
    ...validation,
    formatted: formatPhone(phone),
  };
};

/**
 * Sanitizes phone input by removing invalid characters
 * Only allows +94 format with exactly 9 digits
 * @param {string} value - The input value to sanitize
 * @returns {string} - Sanitized phone number
 */
export const sanitizePhoneInput = (value) => {
  if (!value) return '';
  
  // Only allow digits and +
  let sanitized = value.replace(/[^\d+]/g, '');
  
  // Ensure + only appears at the start
  if (sanitized.includes('+')) {
    const parts = sanitized.split('+');
    sanitized = '+' + parts.join('').replace(/\+/g, '');
  }
  
  // Auto-add +94 if user starts typing with digits
  if (sanitized && !sanitized.startsWith('+')) {
    sanitized = '+94' + sanitized;
  }
  
  // Ensure it starts with +94
  if (!sanitized.startsWith('+94')) {
    if (sanitized.startsWith('+9')) {
      sanitized = '+94' + sanitized.substring(2);
    } else if (sanitized.startsWith('+')) {
      sanitized = '+94';
    }
  }
  
  // Limit to exactly +94 + 9 digits (12 characters total)
  if (sanitized.length > 12) {
    sanitized = sanitized.substring(0, 12);
  }
  
  return sanitized;
};

/**
 * Handles phone input change with validation and sanitization
 * @param {string} value - The input value
 * @param {function} setValue - State setter function
 * @param {function} setError - Error state setter function
 */
export const handlePhoneInput = (value, setValue, setError) => {
  const sanitized = sanitizePhoneInput(value);
  setValue(sanitized);
  
  if (sanitized) {
    const validation = validatePhone(sanitized);
    setError(validation.isValid ? '' : validation.message);
  } else {
    setError('');
  }
};

