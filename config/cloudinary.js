const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const { getErrorMessage } = require('../utils/errorMessages');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create Cloudinary storage for multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'lucid-intuitions',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [
      { width: 1920, height: 1920, crop: 'limit' }, // Increased resolution limit
      { quality: 'auto:best' }, // Higher quality setting
      { fetch_format: 'auto' } // Auto-format (webp for modern browsers)
    ],
    public_id: (req, file) => {
      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      return `intuition-${timestamp}-${randomString}`;
    }
  },
});

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error(getErrorMessage('FILE_UPLOAD', 'INVALID_TYPE')), false);
    }
  },
});

// Cloudinary utility functions
const cloudinaryUtils = {
  // Upload image
  uploadImage: async (file) => {
    try {
      // For multer-storage-cloudinary, the file is already uploaded
      // We just need to return the result
      if (file.path) {
        // If file has path, upload it
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'lucid-intuitions',
          transformation: [
            { width: 1920, height: 1920, crop: 'limit' },
            { quality: 'auto:best' },
            { fetch_format: 'auto' }
          ]
        });
        return result;
      } else {
        // If using multer-storage-cloudinary, file already contains the result
        return {
          public_id: file.filename,
          secure_url: file.path,
          url: file.path
        };
      }
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      
      // Provide user-friendly error messages based on error type
      if (error.message.includes('File size too large')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'TOO_LARGE', 15));
      } else if (error.message.includes('Invalid file type')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'INVALID_TYPE'));
      } else if (error.message.includes('Network')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'NETWORK_ERROR'));
      } else if (error.message.includes('Authentication')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'AUTH_ERROR'));
      } else {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'UPLOAD_FAILED'));
      }
    }
  },

  // Delete image
  deleteImage: async (publicId) => {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result;
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      
      if (error.message.includes('Not found')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'NOT_FOUND'));
      } else if (error.message.includes('Authentication')) {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'AUTH_ERROR'));
      } else {
        throw new Error(getErrorMessage('FILE_UPLOAD', 'DELETE_FAILED'));
      }
    }
  },

  // Get image URL with transformations
  getImageUrl: (publicId, options = {}) => {
    const defaultOptions = {
      width: 800,
      height: 800,
      crop: 'fill',
      quality: 'auto:best',
      fetch_format: 'auto'
    };

    const transformOptions = { ...defaultOptions, ...options };
    return cloudinary.url(publicId, transformOptions);
  },

  // Get optimized image URL for different sizes
  getOptimizedUrl: (publicId, size = 'medium') => {
    const sizes = {
      thumbnail: { width: 200, height: 200, crop: 'fill' },
      small: { width: 500, height: 500, crop: 'fill' },
      medium: { width: 800, height: 800, crop: 'fill' },
      large: { width: 1200, height: 1200, crop: 'limit' },
      xlarge: { width: 1920, height: 1920, crop: 'limit' },
      original: {}
    };

    const options = sizes[size] || sizes.medium;
    return cloudinary.url(publicId, {
      ...options,
      quality: 'auto:best',
      fetch_format: 'auto'
    });
  },

  // Generate multiple sizes for an image
  generateMultipleSizes: (publicId) => {
    return {
      thumbnail: cloudinary.url(publicId, { width: 200, height: 200, crop: 'fill', quality: 'auto:best' }),
      small: cloudinary.url(publicId, { width: 500, height: 500, crop: 'fill', quality: 'auto:best' }),
      medium: cloudinary.url(publicId, { width: 800, height: 800, crop: 'fill', quality: 'auto:best' }),
      large: cloudinary.url(publicId, { width: 1200, height: 1200, crop: 'limit', quality: 'auto:best' }),
      xlarge: cloudinary.url(publicId, { width: 1920, height: 1920, crop: 'limit', quality: 'auto:best' }),
      original: cloudinary.url(publicId, { quality: 'auto:best' })
    };
  }
};

module.exports = {
  cloudinary,
  storage,
  upload,
  cloudinaryUtils
}; 