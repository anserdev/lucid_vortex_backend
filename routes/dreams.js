const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { upload } = require('../config/cloudinary');
const {
  createDream,
  getMyDreams,
  getPublicDreams,
  getDream,
  updateDream,
  deleteDream,
  getDreamStats,
  getAccessibleDreams, // NEW
  shareDream
} = require('../controllers/dreamController');

// Apply authentication to all dream routes
router.use(protect);


/**
 * @swagger
 * /api/dreams/accessible:
 *   get:
 *     summary: Get all dreams accessible to the current user (own, shared, public)
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dreams retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Dream'
 */
router.get('/accessible', getAccessibleDreams);

/**
 * @swagger
 * components:
 *   schemas:
 *     Dream:
 *       type: object
 *       required:
 *         - description
 *         - emotions
 *       properties:
 *         _id:
 *           type: string
 *           description: Dream ID
 *         user:
 *           $ref: '#/components/schemas/User'
 *         description:
 *           type: string
 *           description: Dream description
 *         image:
 *           type: string
 *           description: Image URL (optional)
 *         emotions:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *           description: Dream emotions
 *         dreamSigns:
 *           type: array
 *           items:
 *             type: string
 *           description: Dream signs (hashtags)
 *         isLucidDream:
 *           type: boolean
 *           default: false
 *         lucidMethod:
 *           type: string
 *           enum: [wild, mild, happy, lucid]
 *           description: Required when isLucidDream is true
 *         lucidEvents:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *           description: Lucid dream events (only if isLucidDream is true)
 *         isPublic:
 *           type: boolean
 *           default: false
 *         dreamDate:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     
 *     DreamListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Dream'
 *         pagination:
 *           $ref: '#/components/schemas/Pagination'
 *     
 *     DreamResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           $ref: '#/components/schemas/Dream'
 *         isOwner:
 *           type: boolean
 *     
 *     DreamStats:
 *       type: object
 *       properties:
 *         totalDreams:
 *           type: number
 *         lucidDreams:
 *           type: number
 *         publicDreams:
 *           type: number
 *         dreamsThisMonth:
 *           type: number
 *         lucidDreamsThisMonth:
 *           type: number
 *         lucidDreamPercentage:
 *           type: number
 *     
 *     CreateDreamRequest:
 *       type: object
 *       required:
 *         - description
 *         - emotions
 *       properties:
 *         description:
 *           type: string
 *           description: Dream description
 *         emotions:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *         dreamSigns:
 *           type: array
 *           items:
 *             type: string
 *         isLucidDream:
 *           type: boolean
 *         lucidMethod:
 *           type: string
 *           enum: [wild, mild, happy, lucid]
 *         lucidEvents:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *         isPublic:
 *           type: boolean
 *         dreamDate:
 *           type: string
 *           format: date-time
 *     
 *     UpdateDreamRequest:
 *       type: object
 *       required:
 *         - description
 *         - emotions
 *       properties:
 *         description:
 *           type: string
 *         emotions:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *         dreamSigns:
 *           type: array
 *           items:
 *             type: string
 *         isLucidDream:
 *           type: boolean
 *         lucidMethod:
 *           type: string
 *           enum: [wild, mild, happy, lucid]
 *         lucidEvents:
 *           type: array
 *           items:
 *             type: string
 *             enum: [calm, scary, happy, lucid+, confused]
 *         isPublic:
 *           type: boolean
 *         dreamDate:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/dreams:
 *   post:
 *     summary: Create a new dream
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - description
 *               - emotions
 *             properties:
 *               description:
 *                 type: string
 *                 description: Dream description
 *               emotions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [calm, scary, happy, lucid+, confused]
 *               dreamSigns:
 *                 type: array
 *                 items:
 *                   type: string
 *               isLucidDream:
 *                 type: boolean
 *               lucidMethod:
 *                 type: string
 *                 enum: [wild, mild, happy, lucid]
 *               lucidEvents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [calm, scary, happy, lucid+, confused]
 *               isPublic:
 *                 type: boolean
 *               dreamDate:
 *                 type: string
 *                 format: date-time
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Dream created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DreamResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', upload.single('image'), createDream);

/**
 * @swagger
 * /api/dreams/my-dreams:
 *   get:
 *     summary: Get user's own dreams
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: User's dreams retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DreamListResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/my-dreams', getMyDreams);

/**
 * @swagger
 * /api/dreams/public:
 *   get:
 *     summary: Get public dreams (community dreams)
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Public dreams retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DreamListResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/public', getPublicDreams);

/**
 * @swagger
 * /api/dreams/stats:
 *   get:
 *     summary: Get dream statistics
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dream statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/DreamStats'
 *       401:
 *         description: Unauthorized
 */
router.get('/stats', getDreamStats);

/**
 * @swagger
 * /api/dreams/{id}:
 *   get:
 *     summary: Get a single dream
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dream retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DreamResponse'
 *       404:
 *         description: Dream not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', getDream);

/**
 * @swagger
 * /api/dreams/{id}:
 *   put:
 *     summary: Update a dream
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - description
 *               - emotions
 *             properties:
 *               description:
 *                 type: string
 *               emotions:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [calm, scary, happy, lucid+, confused]
 *               dreamSigns:
 *                 type: array
 *                 items:
 *                   type: string
 *               isLucidDream:
 *                 type: boolean
 *               lucidMethod:
 *                 type: string
 *                 enum: [wild, mild, happy, lucid]
 *               lucidEvents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [calm, scary, happy, lucid+, confused]
 *               isPublic:
 *                 type: boolean
 *               dreamDate:
 *                 type: string
 *                 format: date-time
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Dream updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DreamResponse'
 *       400:
 *         description: Validation error
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Dream not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', upload.single('image'), updateDream);

/**
 * @swagger
 * /api/dreams/{id}:
 *   delete:
 *     summary: Delete a dream
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dream deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Dream not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', deleteDream);


/**
 * @swagger
 * /api/dreams/{id}/share:
 *   post:
 *     summary: Share a dream with another user
 *     tags: [Dreams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: Username of the person to share with
 *     responses:
 *       200:
 *         description: Dream shared successfully
 */
router.post('/:id/share', shareDream);

module.exports = router; 