const express = require('express');
const router = express.Router();
const geminiService = require('../services/geminiService');
const { chatLimiter } = require('../middlewares/rateLimiter');

router.post('/public', chatLimiter, async (req, res) => {
    try {
        const { messages } = req.body;
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: "Messages array is required." });
        }
        const isValid = messages.length > 0 && messages.every(msg =>
            msg && ['user', 'assistant'].includes(msg.role) && typeof msg.content === 'string' && msg.content.trim()
        ) && messages[messages.length - 1].role === 'user';
        if (!isValid) {
            return res.status(400).json({ error: "Each message needs a valid role and content." });
        }
        if (messages[messages.length - 1].content.length > 10000) {
            return res.status(400).json({ error: "Message is too long. Maximum is 10000 characters." });
        }
        
        const responseText = await geminiService.getChatResponse(messages);
        res.json({ content: responseText });
    } catch (error) {
        console.error("Public chat error:", error.message);
        const errMessage = error.message.toLowerCase();
        if (errMessage.includes("429") || errMessage.includes("resource_exhausted") || errMessage.includes("quota")) {
            return res.status(429).json({ error: "RATE_LIMIT" });
        }
        res.status(500).json({ error: "AI service is temporarily unavailable. Please try again." });
    }
});

module.exports = router;
