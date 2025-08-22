const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: General
 *   description: General API information and utility endpoints
 */

/**
 * @swagger
 * /api:
 *   get:
 *     summary: Get API information
 *     description: Retrieve general information about the API
 *     tags: [General]
 *     responses:
 *       200:
 *         description: API information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Welcome to Lucid API
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     auth:
 *                       type: string
 *                       example: /api/auth
 *                     users:
 *                       type: string
 *                       example: /api/users
 *                     intuitions:
 *                       type: string
 *                       example: /api/intuitions
 *                     health:
 *                       type: string
 *                       example: /health
 */
// Public routes
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Lucid API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      intuitions: '/api/intuitions',
      health: '/health'
    }
  });
});

// Protected routes
router.get('/protected', protect, (req, res) => {
  res.json({
    success: true,
    message: 'This is a protected route',
    user: req.user.getPublicProfile()
  });
});

// Optional auth route (works with or without token)
router.get('/optional', optionalAuth, (req, res) => {
  res.json({
    success: true,
    message: 'This route works with or without authentication',
    authenticated: !!req.user,
    user: req.user ? req.user.getPublicProfile() : null
  });
});

// Example of a feature-specific route
router.get('/features', (req, res) => {
  res.json({
    success: true,
    features: [
      'User Authentication',
      'JWT Token Management',
      'Password Reset',
      'User Management',
      'Intuition Portal',
      'Image Upload',
      'AI Assistance',
      'Role-based Authorization',
      'Input Validation',
      'Error Handling',
      'Rate Limiting',
      'Security Headers'
    ]
  });
});

module.exports = router; 