const { asyncHandler, AppError } = require('../middlewares/errorHandler');
const Dream = require('../models/Dream');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const User = require('../models/User');



const createDream = asyncHandler(async (req, res, next) => {
  const {
    description,
    emotions,
    isLucidDream,
    lucidMethod,
    lucidDescription,
    isPublic,
    dreamDate
  } = req.body;

  // Validate required description
  if (!description || description.trim().length === 0) {
    return next(new AppError('Dream description is required', 400));
  }

  // Validate emotions
  if (!emotions || (Array.isArray(emotions) ? emotions.length === 0 : emotions.trim().length === 0)) {
    return next(new AppError('At least one emotion/feeling is required', 400));
  }

  const isLucid = isLucidDream === 'true' || isLucidDream === true;

  // Validate lucid method
  if (isLucid && (!lucidMethod || lucidMethod.trim() === '')) {
    return next(new AppError('Lucid method is required when it is a lucid dream', 400));
  }

  // Prepare dream data
  const dreamData = {
    user: req.user.id,
    description: description.trim(),
    emotions: Array.isArray(emotions) ? emotions : [emotions],
    isLucidDream: isLucid,
    isPublic: isPublic === 'true' || isPublic === true,
    dreamDate: dreamDate ? new Date(dreamDate) : new Date()
  };

  // Add lucid-specific data
  if (isLucid) {
    dreamData.lucidMethod = lucidMethod.trim();
    if (lucidDescription) {
      dreamData.lucidDescription = Array.isArray(lucidDescription)
        ? lucidDescription
        : [lucidDescription];
    }
  }

  // Handle optional image
  if (req.file) {
    dreamData.image = {
      url: req.file.path  // only saving the URL
    };
  }

  // Save dream
  const dream = await Dream.create(dreamData);
  await dream.populate('user', 'username firstName lastName avatar');

  res.status(201).json({
    success: true,
    message: 'Dream logged successfully',
    data: dream.toOwnDreamResponse()
  });
});




// @desc    Get user's own dreams
// @route   GET /api/dreams/my-dreams
// @access  Private
const getMyDreams = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Build query filter
  const queryFilter = { user: req.user.id };

  // Add lucid filter if specified
  if (req.query.lucid === 'true') {
    queryFilter.isLucidDream = true;
  } else if (req.query.lucid === 'false') {
    queryFilter.isLucidDream = false;
  }

  const dreams = await Dream.find(queryFilter)
    .sort({ dreamDate: -1 })
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar');

  const total = await Dream.countDocuments(queryFilter);

  // Transform dreams to include all fields for user's own dreams
  const transformedDreams = dreams.map(dream => dream.toOwnDreamResponse());

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformedDreams,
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

// @desc    Get public dreams (community dreams)
// @route   GET /api/dreams/public
// @access  Private
const getPublicDreams = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Build query filter for public dreams
  const queryFilter = { isPublic: true };

  // Add lucid filter if specified
  if (req.query.lucid === 'true') {
    queryFilter.isLucidDream = true;
  } else if (req.query.lucid === 'false') {
    queryFilter.isLucidDream = false;
  }

  const dreams = await Dream.find(queryFilter)
    .populate('user', 'username firstName lastName avatar')
    .sort({ dreamDate: -1 })
    .skip(startIndex)
    .limit(limit);

  const total = await Dream.countDocuments(queryFilter);

  // Transform dreams to use simplified format for public viewing
  const transformedDreams = dreams.map(dream => dream.toApiResponse());

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformedDreams,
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

// @desc    Get single dream
// @route   GET /api/dreams/:id
// @access  Private
// const getDream = asyncHandler(async (req, res, next) => {
//   const dream = await Dream.findById(req.params.id)
//     .populate('user', 'username firstName lastName avatar');

//   if (!dream) {
//     return next(new AppError('Dream not found', 404));
//   }

//   // Check if user is the owner or if dream is public
//   const isOwner = dream.user._id.toString() === req.user.id;
//   const isPublic = dream.isPublic;

//   if (!isOwner && !isPublic) {
//     return next(new AppError('Dream not found', 404));
//   }

//   // Transform to appropriate response format
//   const transformedData = isOwner ? dream.toOwnDreamResponse() : dream.toApiResponse();

//   res.status(200).json({
//     success: true,
//     data: transformedData,
//     isOwner
//   });
// });

const getDream = asyncHandler(async (req, res, next) => {
  const dream = await Dream.findById(req.params.id)
    .populate('user', 'username firstName lastName avatar');

  if (!dream) {
    return next(new AppError('Dream not found', 404));
  }

  // Check if user can view: owner, public, or shared
  const canView = dream.canView(req.user.id);

  if (!canView) {
    return next(new AppError('Dream not found', 404));
  }

  const isOwner = dream.user._id.toString() === req.user.id;
  const isShared = dream.sharedWith.some(id => id.toString() === req.user.id);

  // Transform response depending on access type
  let transformedData;
  if (isOwner) {
    transformedData = dream.toOwnDreamResponse();
  } else if (isShared) {
    transformedData = dream.toSharedDreamResponse(dream.user);
  } else {
    transformedData = dream.toApiResponse(); // public dream
  }

  res.status(200).json({
    success: true,
    data: transformedData,
    isOwner,
    isShared
  });
});



const updateDream = asyncHandler(async (req, res, next) => {
  const {
    description,
    emotions,
    isLucidDream,
    lucidMethod,
    lucidDescription,
    isPublic,
    dreamDate
  } = req.body;

  const dream = await Dream.findById(req.params.id);

  if (!dream) {
    return next(new AppError('Dream not found', 404));
  }

  // Check ownership
  // if (dream.user.toString() !== req.user.id) {
  //   return next(new AppError('Not authorized to update this dream', 403));
  // }


  const isOwner = dream.user.toString() === req.user.id;
  const isShared = dream.sharedWith.some(id => id.toString() === req.user.id);

  if (!isOwner && !isShared) {
    return next(new AppError('Not authorized to update this dream', 403));
  }
  // Validate description
  if (!description || description.trim().length === 0) {
    return next(new AppError('Dream description is required', 400));
  }

  // Validate emotions
  if (!emotions || (Array.isArray(emotions) ? emotions.length === 0 : emotions.trim().length === 0)) {
    return next(new AppError('At least one emotion/feeling is required', 400));
  }

  const isLucid = isLucidDream === 'true' || isLucidDream === true;

  // Validate lucid method
  if (isLucid && (!lucidMethod || lucidMethod.trim() === '')) {
    return next(new AppError('Lucid method is required when it is a lucid dream', 400));
  }

  // Prepare updated data
  const updateData = {
    description: description.trim(),
    emotions: Array.isArray(emotions) ? emotions : [emotions],
    isLucidDream: isLucid,
    isPublic: isPublic === 'true' || isPublic === true,
    dreamDate: dreamDate ? new Date(dreamDate) : dream.dreamDate
  };

  if (isLucid) {
    updateData.lucidMethod = lucidMethod.trim();
    updateData.lucidDescription = lucidDescription
      ? (Array.isArray(lucidDescription) ? lucidDescription : [lucidDescription])
      : [];
  } else {
    updateData.lucidMethod = undefined;
    updateData.lucidDescription = [];
  }

  // Handle image replacement if provided
  if (req.file) {
    // Delete old image if stored with publicId
    if (dream.image && dream.image.publicId) {
      await deleteImage(dream.image.publicId);
    }

    // Save new image (assuming same storage as createDream)
    updateData.image = {
      url: req.file.path
    };
  }

  const updatedDream = await Dream.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate('user', 'username firstName lastName avatar');

  res.status(200).json({
    success: true,
    message: 'Dream updated successfully',
    data: updatedDream.toOwnDreamResponse()
  });
});


// @desc    Delete dream
// @route   DELETE /api/dreams/:id
// @access  Private
const deleteDream = asyncHandler(async (req, res, next) => {
  const dream = await Dream.findById(req.params.id);

  if (!dream) {
    return next(new AppError('Dream not found', 404));
  }

  // Check if user is the owner
  // if (dream.user.toString() !== req.user.id) {
  //   return next(new AppError('Not authorized to delete this dream', 403));
  // }


  const isOwner = dream.user.toString() === req.user.id;
  const isShared = dream.sharedWith.some(id => id.toString() === req.user.id);

  if (!isOwner && !isShared) {
    return next(new AppError('Not authorized to delete this dream', 403));
  }
  // Delete image from Cloudinary if exists
  if (dream.image && dream.image.publicId) {
    await deleteImage(dream.image.publicId);
  }

  await dream.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Dream deleted successfully'
  });
});

// @desc    Get dream statistics
// @route   GET /api/dreams/stats
// @access  Private
const getDreamStats = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  const [
    totalDreams,
    lucidDreams,
    publicDreams,
    dreamsThisMonth,
    lucidDreamsThisMonth
  ] = await Promise.all([
    Dream.countDocuments({ user: userId }),
    Dream.countDocuments({ user: userId, isLucidDream: true }),
    Dream.countDocuments({ user: userId, isPublic: true }),
    Dream.countDocuments({
      user: userId,
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    }),
    Dream.countDocuments({
      user: userId,
      isLucidDream: true,
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    })
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalDreams,
      lucidDreams,
      publicDreams,
      dreamsThisMonth,
      lucidDreamsThisMonth,
      lucidDreamPercentage: totalDreams > 0 ? Math.round((lucidDreams / totalDreams) * 100) : 0
    }
  });
});

// controllers/dreamController.js (add new function)
const shareDream = asyncHandler(async (req, res, next) => {
  const { username } = req.body; // user to share with

  if (!username) {
    return next(new AppError('Username is required to share dream', 400));
  }

  const targetUser = await User.findOne({ username: username.trim() });
  if (!targetUser) {
    return next(new AppError('User not found', 404));
  }

  const dream = await Dream.findById(req.params.id);
  if (!dream) {
    return next(new AppError('Dream not found', 404));
  }

  // Only owner can share
  // if (dream.user.toString() !== req.user.id) {
  //   return next(new AppError('Not authorized to share this dream', 403));
  // }

  const isOwner = dream.user.toString() === req.user.id;
  const isShared = dream.sharedWith.some(id => id.toString() === req.user.id);

  if (!isOwner && !isShared) {
    return next(new AppError('Not authorized to share this dream', 403));
  }

  // Avoid adding duplicates
  // if (!dream.sharedWith.some(id => id.toString() === targetUser.id.toString())) {
  //   dream.sharedWith.push(targetUser._id);
  //   await dream.save();
  // }

  // res.status(200).json({
  //   success: true,
  //   message: `Dream shared with ${targetUser.username}`
  // });
  if (dream.sharedWith.some(id => id.toString() === targetUser.id.toString())) {
    return res.status(400).json({
      success: false,
      message: `Dream already shared with ${targetUser.username}`,
    });
  }

  // Otherwise, add and save
  dream.sharedWith.push(targetUser._id);
  await dream.save();

  res.status(200).json({
    success: true,
    message: `Dream shared with ${targetUser.username}`
  });
});

// const getAccessibleDreams = asyncHandler(async (req, res, next) => {
//   const dreams = await Dream.find({
//     $or: [
//       { user: req.user.id },
//       { isPublic: true },
//       { sharedWith: req.user.id }
//     ]
//   }).sort({ dreamDate: -1 })
//     .populate('user', 'username firstName lastName avatar');

//   const transformed = dreams.map(dream => {
//     if (dream.user._id.toString() === req.user.id) {
//       return dream.toOwnDreamResponse();
//     }

//     // If shared, add sharedBy field
//     if (dream.sharedWith.some(id => id.toString() === req.user.id)) {
//       return dream.toSharedDreamResponse(dream.user);
//     }

//     return dream.toApiResponse();
//   });

//   res.status(200).json({
//     success: true,
//     data: transformed
//   });
// });

const getAccessibleDreams = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;

  // Build base query for accessible dreams
  const baseQuery = {
    $or: [
      { user: req.user.id },
      { isPublic: true },
      { sharedWith: req.user.id }
    ]
  };

  // Add lucid filter if specified
  if (req.query.lucid === 'true') {
    baseQuery.isLucidDream = true;
  } else if (req.query.lucid === 'false') {
    baseQuery.isLucidDream = false;
  }

  // Find dreams user can access
  const dreams = await Dream.find(baseQuery)
    .sort({ dreamDate: -1 })
    .skip(startIndex)
    .limit(limit)
    .populate('user', 'username firstName lastName avatar');

  const total = await Dream.countDocuments(baseQuery);

  const transformed = dreams.map(dream => {
    if (dream.user._id.toString() === req.user.id) {
      return dream.toOwnDreamResponse();
    }

    if (dream.sharedWith.some(id => id.toString() === req.user.id)) {
      return dream.toSharedDreamResponse(dream.user);
    }

    return dream.toApiResponse();
  });

  // Calculate pagination
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  res.status(200).json({
    success: true,
    data: transformed,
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



module.exports = {
  createDream,
  getMyDreams,
  getPublicDreams,
  getDream,
  updateDream,
  deleteDream,
  getDreamStats,
  shareDream,
  getAccessibleDreams
}; 