const express = require('express');
const router = express.Router();
const intuitionController = require('../controllers/intuitionController');
const { protect } = require('../middlewares/auth');
const { upload } = require('../config/cloudinary');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middlewares/validation');

/**
 * @swagger
 * tags:
 *   name: Intuitions
 *   description: Intuition Portal API endpoints
 */

// Apply authentication to all intuition routes
router.use(protect);

// Validation for creating intuition
const validateCreateIntuition = [
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  
  body('question')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Question must be between 5 and 500 characters'),
  
  body('aiAssistance')
    .optional()
    .isBoolean()
    .withMessage('AI assistance must be a boolean value'),
  
  handleValidationErrors
];

// Validation for adding response
const validateAddResponse = [
  body('response')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Response must be between 1 and 1000 characters'),
  
  handleValidationErrors
];

/**
 * @swagger
 * /api/intuitions:
 *   post:
 *     summary: Create a new intuition
 *     description: Upload an image and create a new intuition with description and private question
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       $ref: '#/components/requestBodies/CreateIntuition'
 *     responses:
 *       201:
 *         description: Intuition created successfully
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
 *                   example: Intuition created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Intuition'
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', 
  upload.single('image'), 
  validateCreateIntuition, 
  intuitionController.createIntuition
);

/**
 * @swagger
 * /api/intuitions/my:
 *   get:
 *     summary: Get user's intuitions
 *     description: Retrieve all intuitions created by the current user
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: User's intuitions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Intuition'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/my', intuitionController.getMyIntuitions);

/**
 * @swagger
 * /api/intuitions/challenges:
 *   get:
 *     summary: Get all challenges
 *     description: Retrieve all active challenges (all intuitions)
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Challenges retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Intuition'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/challenges', intuitionController.getChallenges);

/**
 * @swagger
 * /api/intuitions/submitted:
 *   get:
 *     summary: Get submitted intuitions
 *     description: Retrieve intuitions that the user has responded to
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Submitted intuitions retrieved successfully (includes review data for user's responses)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubmittedIntuitionResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/submitted', intuitionController.getSubmittedIntuitions);

/**
 * @swagger
 * /api/intuitions/hosted:
 *   get:
 *     summary: Get hosted intuitions
 *     description: Retrieve intuitions created by the current user
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Hosted intuitions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Intuition'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/hosted', intuitionController.getHostedIntuitions);

/**
 * @swagger
 * /api/intuitions/active:
 *   get:
 *     summary: Get active intuitions
 *     description: Retrieve all active intuitions available for responding (excluding user's own)
 *     tags: [Intuitions]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: User ID to exclude (optional, uses default if not provided)
 *     responses:
 *       200:
 *         description: Active intuitions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Intuition'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Removed active route - replaced with challenges, submitted, and hosted routes

/**
 * @swagger
 * /api/intuitions/stats:
 *   get:
 *     summary: Get intuition statistics
 *     description: Retrieve statistics for user's intuitions
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/IntuitionStats'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/stats', intuitionController.getIntuitionStats);

/**
 * @swagger
 * /api/intuitions/{id}:
 *   get:
 *     summary: Get single intuition
 *     description: Retrieve a specific intuition by ID with all responses
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     responses:
 *       200:
 *         description: Intuition retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Intuition'
 *                 isOwner:
 *                   type: boolean
 *                   description: Whether the current user owns this intuition
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', intuitionController.getIntuition);

/**
 * @swagger
 * /api/intuitions/{id}/responses:
 *   post:
 *     summary: Add response to intuition
 *     description: Add a response to an existing intuition
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     requestBody:
 *       $ref: '#/components/requestBodies/AddResponse'
 *     responses:
 *       200:
 *         description: Response added successfully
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
 *                   example: Response added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     responseCount:
 *                       type: integer
 *                       description: Total number of responses
 *                     remainingResponses:
 *                       type: integer
 *                       description: Number of responses remaining
 *                     isExpired:
 *                       type: boolean
 *                       description: Whether the intuition has expired
 *       400:
 *         description: Bad request - validation error or business rule violation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:id/responses', 
  validateAddResponse, 
  intuitionController.addResponse
);

/**
 * @swagger
 * /api/intuitions/{id}/review:
 *   post:
 *     summary: Submit review for intuition
 *     description: Submit review for an intuition (changes status to closed)
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     responses:
 *       200:
 *         description: Review submitted successfully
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
 *                   example: Review submitted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: Intuition ID
 *                     status:
 *                       type: string
 *                       enum: [in_progress, to_be_reviewed, closed]
 *                       description: Current status
 *                     statusText:
 *                       type: string
 *                       description: Human-readable status
 *                     reviewSubmittedAt:
 *                       type: string
 *                       format: date-time
 *                       description: Review submission timestamp
 *       400:
 *         description: Review cannot be submitted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Only creator can submit review
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:id/review', intuitionController.submitReview);

/**
 * @swagger
 * /api/intuitions/{id}/review-responses:
 *   get:
 *     summary: Get responses for review
 *     description: Get all responses for an intuition that needs to be reviewed
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     responses:
 *       200:
 *         description: Responses retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     intuition:
 *                       $ref: '#/components/schemas/Intuition'
 *                     responses:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Response ID
 *                           user:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                               username:
 *                                 type: string
 *                               firstName:
 *                                 type: string
 *                               lastName:
 *                                 type: string
 *                               avatar:
 *                                 type: string
 *                               fullName:
 *                                 type: string
 *                           response:
 *                             type: string
 *                             description: User's intuition response
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           isLanded:
 *                             type: boolean
 *                             nullable: true
 *                             description: Whether the response landed (set during review)
 *                           comment:
 *                             type: string
 *                             nullable: true
 *                             description: Review comment (set during review)
 *                     totalResponses:
 *                       type: integer
 *                       description: Total number of responses
 *       400:
 *         description: Intuition not ready for review
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Only creator can review responses
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id/review-responses', intuitionController.getResponsesForReview);

/**
 * @swagger
 * /api/intuitions/{id}/bulk-review:
 *   post:
 *     summary: Submit bulk review for intuition
 *     description: Submit reviews for all responses (mark as landed/not landed with comments)
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reviews]
 *             properties:
 *               reviews:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [responseId, isLanded]
 *                   properties:
 *                     responseId:
 *                       type: string
 *                       description: Response ID to review
 *                     isLanded:
 *                       type: boolean
 *                       description: Whether the response landed
 *                     comment:
 *                       type: string
 *                       description: Optional comment for the response
 *     responses:
 *       200:
 *         description: Bulk review submitted successfully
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
 *                   example: Bulk review submitted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       description: Intuition ID
 *                     status:
 *                       type: string
 *                       enum: [in_progress, to_be_reviewed, closed]
 *                       description: Current status after review
 *                     statusText:
 *                       type: string
 *                       description: Human-readable status
 *                     reviewSubmittedAt:
 *                       type: string
 *                       format: date-time
 *                       description: Review submission timestamp
 *                     totalReviewed:
 *                       type: integer
 *                       description: Number of responses reviewed
 *       400:
 *         description: Invalid request or intuition not ready for review
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Only creator can submit reviews
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:id/bulk-review', intuitionController.submitBulkReview);

/**
 * @swagger
 * /api/intuitions/{id}:
 *   delete:
 *     summary: Delete intuition
 *     description: Delete an intuition and its associated image file
 *     tags: [Intuitions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Intuition ID
 *     responses:
 *       200:
 *         description: Intuition deleted successfully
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
 *                   example: Intuition deleted successfully
 *       404:
 *         description: Intuition not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', intuitionController.deleteIntuition);

module.exports = router; 