const router = require('express').Router();
const { getOrCreateConversation, getUserConversations, startConversation } = require('../controllers/conversationController.js');
const authMiddleware = require('../middleware/authMiddleware.js');

router.post('/create', authMiddleware, getOrCreateConversation);
router.post('/start', authMiddleware, startConversation);
router.get('/', authMiddleware, getUserConversations);

module.exports = router;
