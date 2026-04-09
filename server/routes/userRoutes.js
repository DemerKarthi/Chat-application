const router = require('express').Router();
const { searchUsers, getCurrentUser, updateUser } = require('../controllers/userController.js');
const authMiddleware = require('../middleware/authMiddleware.js');

router.get('/search', authMiddleware, searchUsers);
router.get('/me', authMiddleware, getCurrentUser);
router.put('/update', authMiddleware, updateUser);

module.exports = router;
