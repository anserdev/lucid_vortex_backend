const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getErrorMessage, createErrorResponse } = require('./errorMessages');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  console.log('MIME TYPE:', file.mimetype);
  // Allow images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error(getErrorMessage('FILE_UPLOAD', 'INVALID_TYPE')), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 15 * 1024 * 1024 // 15MB default
  },
  fileFilter: fileFilter
});

// Single file upload
const uploadSingle = upload.single('image');

// Multiple files upload
const uploadMultiple = upload.array('image', 10); // Max 10 files

// Avatar upload (single image)
const uploadAvatar = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB for avatars (increased from 2MB)
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error(getErrorMessage('FILE_UPLOAD', 'INVALID_TYPE')), false);
    }
  }
}).single('avatar');

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 15 * 1024 * 1024;
      const maxSizeMB = Math.round(maxSize / (1024 * 1024));
      return res.status(400).json(createErrorResponse(
        getErrorMessage('FILE_UPLOAD', 'TOO_LARGE', maxSizeMB),
        'FILE_TOO_LARGE',
        { maxSizeMB }
      ));
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json(createErrorResponse(
        getErrorMessage('FILE_UPLOAD', 'TOO_MANY'),
        'TOO_MANY_FILES',
        { maxFiles: 10 }
      ));
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json(createErrorResponse(
        getErrorMessage('FILE_UPLOAD', 'UNEXPECTED_FIELD'),
        'UNEXPECTED_FILE_FIELD'
      ));
    }
    if (err.code === 'LIMIT_FIELD_COUNT') {
      return res.status(400).json(createErrorResponse(
        getErrorMessage('FILE_UPLOAD', 'TOO_MANY_FIELDS'),
        'TOO_MANY_FIELDS'
      ));
    }
    if (err.code === 'LIMIT_FIELD_SIZE') {
      return res.status(400).json(createErrorResponse(
        getErrorMessage('FILE_UPLOAD', 'FIELD_TOO_LARGE'),
        'FIELD_TOO_LARGE'
      ));
    }
  }

  if (err.message.includes('Please upload only image files')) {
    return res.status(400).json(createErrorResponse(
      err.message,
      'INVALID_FILE_TYPE',
      { supportedFormats: ['JPG', 'JPEG', 'PNG', 'GIF', 'WebP'] }
    ));
  }

  next(err);
};

// Delete file utility
const deleteFile = (filename) => {
  const filePath = path.join(uploadDir, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadAvatar,
  handleUploadError,
  deleteFile
}; 