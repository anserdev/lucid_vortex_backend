const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');
const { generateTokenPair } = require('../utils/jwt');

// Send token response with refresh token
const sendTokenResponse = async (user, statusCode, res, deviceInfo = 'Unknown') => {
  // Generate token pair
  const { accessToken, refreshToken, refreshTokenExpiresAt } = generateTokenPair(user._id);
  
  // Save refresh token to user
  await user.addRefreshToken(refreshToken, refreshTokenExpiresAt, deviceInfo);

  res.status(statusCode).json({
    success: true,
    accessToken,
    refreshToken,
    user: user.getPublicProfile(),
    expiresIn: process.env.JWT_EXPIRES_IN || '365d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res, next) => {
  const { username, email, password, firstName, lastName } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmailOrUsername(email);
  if (existingUser) {
    return next(new AppError('User already exists with this email or username', 400));
  }

  // Create user
  const user = await User.create({
    username,
    email,
    password,
    firstName,
    lastName
  });

  const deviceInfo = req.headers['user-agent'] || 'Unknown';
  await sendTokenResponse(user, 201, res, deviceInfo);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  // Check if user exists and password is correct
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid credentials', 401));
  }

  // Check if user is active
  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated', 401));
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  const deviceInfo = req.headers['user-agent'] || 'Unknown';
  await sendTokenResponse(user, 200, res, deviceInfo);
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refreshToken = asyncHandler(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required', 400));
  }

  // Find user with this refresh token
  const user = await User.findOne({
    'refreshTokens.token': refreshToken
  });

  if (!user) {
    return next(new AppError('Invalid refresh token', 401));
  }

  // Validate refresh token
  if (!user.validateRefreshToken(refreshToken)) {
    return next(new AppError('Refresh token is expired or invalid', 401));
  }

  // Generate new access token
  const { generateAccessToken } = require('../utils/jwt');
  const newAccessToken = generateAccessToken(user._id);

  res.status(200).json({
    success: true,
    accessToken: newAccessToken,
    expiresIn: process.env.JWT_EXPIRE || '15m'
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    // Remove the specific refresh token
    await req.user.removeRefreshToken(refreshToken);
  }

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Logout from all devices
// @route   POST /api/auth/logout-all
// @access  Private
const logoutAll = asyncHandler(async (req, res, next) => {
  // Clear all refresh tokens
  await req.user.clearAllRefreshTokens();

  res.status(200).json({
    success: true,
    message: 'Logged out from all devices successfully'
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  res.status(200).json({
    success: true,
    user: user.getPublicProfile()
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
const updateProfile = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, username } = req.body;

  // Check if username is being changed and if it's already taken
  if (username && username !== req.user.username) {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return next(new AppError('This username is already taken. Please choose a different username.', 400));
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    { firstName, lastName, username },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    user: updatedUser.getPublicProfile()
  });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Your current password is incorrect. Please try again.', 401));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return next(new AppError('No account found with that email address. Please check your email or create a new account.', 404));
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save();

  // TODO: Send email with reset token
  // For now, just return the token (in production, send via email)
  res.status(200).json({
    success: true,
    message: 'Password reset token sent to email',
    resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
  });
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resetToken
// @access  Public
const resetPassword = asyncHandler(async (req, res, next) => {
  const { resetToken } = req.params;
  const { password } = req.body;

  // Get hashed token
  const passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('The password reset link is invalid or has expired. Please request a new password reset.', 400));
  }

  // Set new password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword
}; 