const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Generate access token (short-lived)
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '15m' }
  );
};

// Generate refresh token (long-lived)
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Verify access token
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid access token');
  }
};

// Calculate refresh token expiration (30 days)
const getRefreshTokenExpiration = () => {
  const expiresIn = process.env.REFRESH_TOKEN_EXPIRE || '30d';
  const now = new Date();
  
  if (expiresIn.includes('d')) {
    const days = parseInt(expiresIn);
    return new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
  } else if (expiresIn.includes('h')) {
    const hours = parseInt(expiresIn);
    return new Date(now.getTime() + (hours * 60 * 60 * 1000));
  } else {
    // Default to 30 days
    return new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
  }
};

// Generate both access and refresh tokens
const generateTokenPair = (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken();
  const refreshTokenExpiresAt = getRefreshTokenExpiration();
  
  return {
    accessToken,
    refreshToken,
    refreshTokenExpiresAt
  };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  getRefreshTokenExpiration,
  generateTokenPair
}; 