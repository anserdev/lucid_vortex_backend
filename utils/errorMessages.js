// User-friendly error messages for better frontend experience
const errorMessages = {
  // File upload errors
  FILE_UPLOAD: {
    TOO_LARGE: (maxSizeMB) => `File size is too large. Please upload an image smaller than ${maxSizeMB}MB.`,
    INVALID_TYPE: 'Please upload only image files (JPG, PNG, GIF, WebP). Other file types are not supported.',
    MISSING: 'Please select an image to upload.',
    TOO_MANY: 'You can only upload up to 10 images at once. Please reduce the number of files.',
    UNEXPECTED_FIELD: 'Unexpected file field detected. Please check your upload form.',
    TOO_MANY_FIELDS: 'Too many form fields. Please simplify your request.',
    FIELD_TOO_LARGE: 'Field size is too large. Please reduce the text content.',
    UPLOAD_FAILED: 'Failed to upload image. Please try again or contact support if the problem persists.',
    NETWORK_ERROR: 'Network error occurred while uploading. Please check your internet connection and try again.',
    AUTH_ERROR: 'Upload service authentication failed. Please try again later.',
    DELETE_FAILED: 'Failed to delete image. Please try again or contact support if the problem persists.',
    NOT_FOUND: 'Image not found or already deleted.'
  },

  // Authentication errors
  AUTH: {
    INVALID_TOKEN: 'Your session is invalid. Please log in again.',
    EXPIRED_TOKEN: 'Your session has expired. Please log in again.',
    INVALID_CREDENTIALS: 'Invalid email or password. Please check your credentials and try again.',
    EMAIL_NOT_FOUND: 'No account found with that email address. Please check your email or create a new account.',
    USERNAME_TAKEN: 'This username is already taken. Please choose a different username.',
    EMAIL_TAKEN: 'An account with this email already exists. Please use a different email or try logging in.',
    WEAK_PASSWORD: 'Password is too weak. Please choose a stronger password with at least 8 characters.',
    CURRENT_PASSWORD_INCORRECT: 'Your current password is incorrect. Please try again.',
    RESET_TOKEN_INVALID: 'The password reset link is invalid or has expired. Please request a new password reset.',
    ACCOUNT_LOCKED: 'Your account has been temporarily locked. Please try again later or contact support.',
    INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action.'
  },

  // Validation errors
  VALIDATION: {
    REQUIRED: (field) => `${field} is required. Please fill in this field.`,
    MIN_LENGTH: (field, min) => `${field} must be at least ${min} characters long.`,
    MAX_LENGTH: (field, max) => `${field} must be no more than ${max} characters long.`,
    INVALID_EMAIL: 'Please enter a valid email address.',
    INVALID_FORMAT: (field) => `Please enter a valid ${field.toLowerCase()}.`,
    ENUM_VALUE: (field) => `${field} must be one of the allowed values.`,
    UNIQUE_FIELD: (field) => `${field} already exists. Please choose a different ${field.toLowerCase()}.`
  },

  // Resource errors
  RESOURCE: {
    NOT_FOUND: 'The requested resource was not found. Please check the URL and try again.',
    ALREADY_EXISTS: 'This resource already exists.',
    DELETED: 'This resource has been deleted.',
    UNAUTHORIZED: 'You are not authorized to access this resource.',
    FORBIDDEN: 'Access to this resource is forbidden.'
  },

  // Server errors
  SERVER: {
    INTERNAL_ERROR: 'An unexpected error occurred. Please try again later.',
    SERVICE_UNAVAILABLE: 'Service is temporarily unavailable. Please try again later.',
    TIMEOUT: 'Request timed out. Please try again.',
    RATE_LIMIT: 'Too many requests. Please slow down and try again later.',
    MAINTENANCE: 'Service is under maintenance. Please try again later.'
  },

  // Business logic errors
  BUSINESS: {
    INTUITION_EXPIRED: 'This intuition has expired and can no longer be accessed.',
    RESPONSES_LIMIT: 'You have reached the maximum number of responses for this intuition.',
    INSUFFICIENT_CREDITS: 'You do not have enough credits to perform this action.',
    FEATURE_DISABLED: 'This feature is currently disabled.',
    MAINTENANCE_MODE: 'The application is currently in maintenance mode. Please try again later.'
  }
};

// Helper function to get error message with dynamic values
const getErrorMessage = (category, type, ...args) => {
  const message = errorMessages[category]?.[type];
  if (typeof message === 'function') {
    return message(...args);
  }
  return message || 'An error occurred. Please try again.';
};

// Helper function to create consistent error response
const createErrorResponse = (message, errorCode = null, additionalData = {}) => {
  return {
    success: false,
    message,
    ...(errorCode && { errorCode }),
    ...additionalData
  };
};

module.exports = {
  errorMessages,
  getErrorMessage,
  createErrorResponse
};
