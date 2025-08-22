// Custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'The requested resource was not found. Please check the URL and try again.';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
    const message = `${fieldName} already exists. Please choose a different ${fieldName.toLowerCase()}.`;
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => {
      // Make validation messages more user-friendly
      let message = val.message;
      if (message.includes('required')) {
        message = `${val.path} is required. Please fill in this field.`;
      } else if (message.includes('minimum')) {
        message = `${val.path} must be at least ${val.properties.minLength} characters long.`;
      } else if (message.includes('maximum')) {
        message = `${val.path} must be no more than ${val.properties.maxLength} characters long.`;
      } else if (message.includes('enum')) {
        message = `${val.path} must be one of the allowed values.`;
      }
      return message;
    });
    const message = messages.join('. ');
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Your session is invalid. Please log in again.';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Your session has expired. Please log in again.';
    error = new AppError(message, 401);
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 15 * 1024 * 1024;
    const maxSizeMB = Math.round(maxSize / (1024 * 1024));
    const message = `File size is too large. Please upload an image smaller than ${maxSizeMB}MB.`;
    error = new AppError(message, 400);
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    const message = 'You can only upload up to 10 images at once. Please reduce the number of files.';
    error = new AppError(message, 400);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    const message = 'Unexpected file field detected. Please check your upload form.';
    error = new AppError(message, 400);
  }

  if (err.code === 'LIMIT_FIELD_COUNT') {
    const message = 'Too many form fields. Please simplify your request.';
    error = new AppError(message, 400);
  }

  if (err.code === 'LIMIT_FIELD_SIZE') {
    const message = 'Field size is too large. Please reduce the text content.';
    error = new AppError(message, 400);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  asyncHandler
}; 