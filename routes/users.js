const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/auth');

// Apply protection to all routes
router.use(protect);

// Admin only routes
router.route('/')
  // .get(authorize('admin'), userController.getUsers)
  .get(userController.getUsers)

  .post(authorize('admin'), userController.createUser);

router.get('/stats', authorize('admin'), userController.getUserStats);

router.route('/:id')
  .get(authorize('admin'), userController.getUser)
  .put(authorize('admin'), userController.updateUser)
  .delete(authorize('admin'), userController.deleteUser);

router.put('/:id/deactivate', authorize('admin'), userController.deactivateUser);
router.put('/:id/activate', authorize('admin'), userController.activateUser);

module.exports = router; 