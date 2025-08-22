const Intuition = require('../models/Intuition');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');
const { cloudinaryUtils } = require('../config/cloudinary');
const { getErrorMessage } = require('../utils/errorMessages');

// @desc    Create new intuition
// @route   POST /api/intuitions
// @access  Private
const createIntuition = asyncHandler(async (req, res, next) => {
  const { description, question, aiAssistance } = req.body;
  console.log(req.body);
  // Check if image was uploaded
  if (!req.file) {
    return next(new AppError(getErrorMessage('FILE_UPLOAD', 'MISSING'), 400));
  }

  // Use authenticated user
  const user = req.user.id;

  // With multer-storage-cloudinary, the file is already uploaded
  // req.file contains the Cloudinary result
  const imageSizes = cloudinaryUtils.generateMultipleSizes(req.file.filename);

  // Create intuition with explicit expiresAt
  const intuition = await Intuition.create({
    user: user,
    image: {
      publicId: req.file.filename,
      url: req.file.path,
    },
    description,
    question,
    aiAssistance: aiAssistance === 'true' || aiAssistance === true,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  });

  res.status(201).json({
    success: true,
    message: 'Intuition created successfully',
    data: {
      id: intuition._id,
      image: intuition.image.url,
      question: intuition.question,
      aiAssistance: intuition.aiAssistance,
      expiresAt: intuition.expiresAt,
      remainingResponses: intuition.remainingResponses,
      daysRemaining: intuition.daysRemaining
    }
  });
});

// @desc    Get user's intuitions
// @route   GET /api/intuitions/my
// @access  Private
const getMyIntuitions = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Use authenticated user
  const userId = req.user.id;

  const intuitions = await Intuition.findByUser(userId)
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar');

  const total = await Intuition.countDocuments({ user: userId });

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: intuitions,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  });
});

// @desc    Get all challenges (for Challenges tab)
// @route   GET /api/intuitions/challenges
// @access  Private
const getChallenges = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Use authenticated user
  const userId = req.user.id;

  // Get all active challenges from other users (exclude current user's intuitions)
  const intuitions = await Intuition.find({
    isActive: true,
    isExpired: false,
    expiresAt: { $gt: new Date() },
    responseCount: { $lt: 20 },
    user: { $ne: userId } // Exclude current user's intuitions
  })
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar')
    .select('-question') // Don't include private questions
    .sort({ createdAt: -1 }); // Sort by newest first

  const total = await Intuition.countDocuments({
    isActive: true,
    isExpired: false,
    expiresAt: { $gt: new Date() },
    responseCount: { $lt: 20 },
    user: { $ne: userId } // Exclude current user's intuitions
  });

  // Transform intuitions to use image URLs only
  const transformedIntuitions = intuitions.map(intuition => intuition.toApiResponse());

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformedIntuitions,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  });
});

// @desc    Get submitted intuitions (intuitions user has responded to)
// @route   GET /api/intuitions/submitted
// @access  Private
const getSubmittedIntuitions = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Use authenticated user
  const userId = req.user.id;

  // Get intuitions that the user has responded to
  const intuitions = await Intuition.findRespondedByUser(userId)
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar')
    .select('-question')
    .sort({ createdAt: -1 }); // Don't include private questions

  const total = await Intuition.countDocuments({ respondedBy: userId });

  // Transform intuitions to include review data for current user's responses
  const transformedIntuitions = intuitions.map(intuition => {
    const transformed = intuition.toApiResponse();

    // Find the current user's response and add review data
    const userResponse = intuition.responses.find(response =>
      response.user.toString() === userId
    );

    if (userResponse) {
      transformed.userResponse = {
        isLanded: userResponse.isLanded,
        comment: userResponse.comment,
        reviewedAt: userResponse.reviewedAt
      };
    }

    return transformed;
  });

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformedIntuitions,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  });
});

// @desc    Get hosted intuitions (user's own posted intuitions)
// @route   GET /api/intuitions/hosted
// @access  Private
const getHostedIntuitions = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Use authenticated user
  const userId = req.user.id;

  // Get user's own intuitions
  const intuitions = await Intuition.findByUser(userId)
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar')
    .sort({ createdAt: -1 });

  const total = await Intuition.countDocuments({ user: userId });

  // Transform intuitions to use image URLs only and include question for hosted intuitions
  const transformedIntuitions = intuitions.map(intuition => intuition.toHostedApiResponse());

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformedIntuitions,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  });
});

// @desc    Get single intuition (with responses)
// @route   GET /api/intuitions/:id
// @access  Private
const getIntuition = asyncHandler(async (req, res, next) => {
  const intuition = await Intuition.findById(req.params.id)
    .populate('user', 'username firstName lastName avatar')
    .populate('responses.user', 'username firstName lastName avatar');

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Check if user is the owner (to show private question)
  const isOwner = intuition.user._id.toString() === req.user.id;

  // Transform to API response format - include question for owner
  const transformedData = isOwner ? intuition.toHostedApiResponse() : intuition.toApiResponse();

  res.status(200).json({
    success: true,
    data: transformedData,
    isOwner
  });
});

// @desc    Add response to intuition
// @route   POST /api/intuitions/:id/responses
// @access  Private
const addResponse = asyncHandler(async (req, res, next) => {
  const { response } = req.body;

  if (!response || response.trim().length === 0) {
    return next(new AppError('Response text is required', 400));
  }

  const intuition = await Intuition.findById(req.params.id);

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Use authenticated user
  const responderId = req.user.id;

  // Check if user is trying to respond to their own intuition
  if (intuition.user.toString() === responderId) {
    return next(new AppError('You cannot respond to your own intuition', 400));
  }

  // Check if user has already responded
  const hasResponded = intuition.responses.some(
    r => r.user.toString() === responderId
  );

  if (hasResponded) {
    return next(new AppError('You have already responded to this intuition', 400));
  }

  // Add response
  await intuition.addResponse(responderId, response);

  res.status(200).json({
    success: true,
    message: 'Response added successfully',
    data: {
      responseCount: intuition.responseCount,
      remainingResponses: intuition.remainingResponses,
      isExpired: intuition.isExpired
    }
  });
});

// @desc    Delete intuition
// @route   DELETE /api/intuitions/:id
// @access  Private
const deleteIntuition = asyncHandler(async (req, res, next) => {
  const intuition = await Intuition.findById(req.params.id);

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Check ownership
  if (intuition.user.toString() !== req.user.id) {
    return next(new AppError('Not authorized to delete this intuition', 403));
  }

  // Delete the image from Cloudinary
  if (intuition.image && intuition.image.publicId) {
    try {
      await cloudinaryUtils.deleteImage(intuition.image.publicId);
    } catch (error) {
      console.error('Failed to delete image from Cloudinary:', error);
      // Continue with deletion even if Cloudinary delete fails
    }
  }

  await intuition.remove();

  res.status(200).json({
    success: true,
    message: 'Intuition deleted successfully'
  });
});

// @desc    Get responses for review
// @route   GET /api/intuitions/:id/review-responses
// @access  Private
const getResponsesForReview = asyncHandler(async (req, res, next) => {
  const intuition = await Intuition.findById(req.params.id)
    .populate('responses.user', 'username firstName lastName avatar')
    .populate('user', 'username firstName lastName');

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Check if user is the creator
  if (intuition.user._id.toString() !== req.user.id) {
    return next(new AppError('Only the creator can review responses', 403));
  }

  // Check if intuition is ready for review
  const status = intuition.status;
  if (status !== 'to_be_reviewed') {
    return next(new AppError(`Intuition is not ready for review. Current status: ${status}`, 400));
  }

  // Format responses for review screen
  const reviewResponses = intuition.responses.map(response => ({
    _id: response._id,
    user: {
      _id: response.user._id,
      username: response.user.username,
      firstName: response.user.firstName,
      lastName: response.user.lastName,
      avatar: response.user.avatar,
      fullName: `${response.user.firstName} ${response.user.lastName}`
    },
    response: response.response,
    createdAt: response.createdAt,
    // These will be set by the frontend during review
    isLanded: null,
    comment: null
  }));

  res.status(200).json({
    success: true,
    data: {
      intuition: {
        _id: intuition._id,
        description: intuition.description,
        image: intuition.image,
        responseCount: intuition.responseCount,
        maxResponses: intuition.maxResponses,
        expiresAt: intuition.expiresAt,
        status: intuition.status,
        statusText: intuition.statusText
      },
      responses: reviewResponses,
      totalResponses: reviewResponses.length
    }
  });
});

// @desc    Submit bulk review for intuition
// @route   POST /api/intuitions/:id/bulk-review
// @access  Private
const submitBulkReview = asyncHandler(async (req, res, next) => {
  const { reviews } = req.body;

  if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
    return next(new AppError('Reviews array is required', 400));
  }

  const intuition = await Intuition.findById(req.params.id);

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Check if user is the creator
  if (intuition.user.toString() !== req.user.id) {
    return next(new AppError('Only the creator can submit reviews', 403));
  }

  // Check if intuition is ready for review
  const status = intuition.status;
  if (status !== 'to_be_reviewed') {
    return next(new AppError(`Intuition is not ready for review. Current status: ${status}`, 400));
  }

  if (status !== 'to_be_reviewed') {
    return next(new AppError(`Intuition is not ready for review. Current status: ${status}`, 400));
  }

  // Validate reviews structure
  for (const review of reviews) {
    if (!review.responseId || typeof review.isLanded !== 'boolean') {
      return next(new AppError('Each review must have responseId and isLanded fields', 400));
    }
  }

  // Update responses with review data
  for (const review of reviews) {
    console.log('Looking for responseId:', review.responseId);
    console.log('Available response IDs:', intuition.responses.map(r => r._id.toString()));

    const response = intuition.responses.id(review.responseId);
    if (response) {
      console.log('Found response, updating with isLanded:', review.isLanded);
      response.isLanded = review.isLanded;
      response.comment = review.comment || null;
      response.reviewedAt = new Date();
      response.reviewedBy = req.user.id;
    } else {
      console.log('Response not found for ID:', review.responseId);
      // Try to find by user ID as fallback
      const responseByUser = intuition.responses.find(r => r.user.toString() === review.responseId);
      if (responseByUser) {
        console.log('Found response by user ID, updating with isLanded:', review.isLanded);
        responseByUser.isLanded = review.isLanded;
        responseByUser.comment = review.comment || null;
        responseByUser.reviewedAt = new Date();
        responseByUser.reviewedBy = req.user.id;
        console.log('Response updated successfully by user ID');
      } else {
        console.log('Response not found by user ID either:', review.responseId);
      }
    }
  }
  intuition.markModified('responses');
  // Save the updated responses first
  await intuition.save();

  // Submit the review (this will change status to closed)
  await intuition.submitReview(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Bulk review submitted successfully',
    data: {
      id: intuition._id,
      status: intuition.status,
      statusText: intuition.statusText,
      reviewSubmittedAt: intuition.reviewSubmittedAt,
      totalReviewed: reviews.length
    }
  });
});

// @desc    Submit review for intuition
// @route   POST /api/intuitions/:id/review
// @access  Private
const submitReview = asyncHandler(async (req, res, next) => {
  const intuition = await Intuition.findById(req.params.id);

  if (!intuition) {
    return next(new AppError('Intuition not found', 404));
  }

  // Submit review
  await intuition.submitReview(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Review submitted successfully',
    data: {
      id: intuition._id,
      status: intuition.status,
      statusText: intuition.statusText,
      reviewSubmittedAt: intuition.reviewSubmittedAt
    }
  });
});

// @desc    Get intuition statistics
// @route   GET /api/intuitions/stats
// @access  Private
const getIntuitionStats = asyncHandler(async (req, res, next) => {
  // Use authenticated user
  const userId = req.user.id;

  const stats = await Intuition.aggregate([
    {
      $match: { user: userId }
    },
    {
      $group: {
        _id: null,
        totalIntuitions: { $sum: 1 },
        activeIntuitions: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$isActive', true] },
                  { $eq: ['$isExpired', false] },
                  { $gt: ['$expiresAt', new Date()] },
                  { $lt: ['$responseCount', 20] }
                ]
              },
              1,
              0
            ]
          }
        },
        totalResponses: { $sum: '$responseCount' },
        averageResponses: { $avg: '$responseCount' }
      }
    }
  ]);

  const userStats = stats[0] || {
    totalIntuitions: 0,
    activeIntuitions: 0,
    totalResponses: 0,
    averageResponses: 0
  };

  res.status(200).json({
    success: true,
    data: userStats
  });
});

module.exports = {
  createIntuition,
  getMyIntuitions,
  getChallenges,
  getSubmittedIntuitions,
  getHostedIntuitions,
  getIntuition,
  addResponse,
  submitReview,
  deleteIntuition,
  getIntuitionStats,
  getResponsesForReview,
  submitBulkReview
}; 