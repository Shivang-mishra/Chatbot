const express = require('express');
const router = express.Router();
const conversationController = require('../controllers/conversationController');
const { chatLimiter } = require('../middlewares/rateLimiter');

router.post('/', conversationController.createConversation);
router.get('/', conversationController.getConversations);
router.get('/:id', conversationController.getConversationById);
router.post('/:id/messages', chatLimiter, conversationController.addMessageToConversation);
router.delete('/:id', conversationController.deleteConversation);
router.put('/:id/rename', conversationController.renameConversation);

module.exports = router;
