const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const conversationController = require('../controllers/conversationController');
const { chatLimiter } = require('../middlewares/rateLimiter');

router.param('id', (req, res, next, id) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(404).json({ error: "Conversation not found." });
    }
    next();
});

router.post('/', conversationController.createConversation);
router.get('/', conversationController.getConversations);
router.get('/:id', conversationController.getConversationById);
router.post('/:id/messages', chatLimiter, conversationController.addMessageToConversation);
router.post('/:id/regenerate', chatLimiter, conversationController.regenerateMessage);
router.delete('/:id', conversationController.deleteConversation);
router.put('/:id/rename', conversationController.renameConversation);

module.exports = router;
