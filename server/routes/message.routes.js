const express = require("express");

const router = express.Router();

const {
  createMessage,
  getConversation,
  getUserMessages,
  markConversationRead,
} = require("../controllers/message.controller");

// ==========================================
// Test
// ==========================================

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Message Route Working",
  });
});

// ==========================================
// Create Message
// ==========================================

router.post("/", createMessage);

// ==========================================
// Get User Messages
// ==========================================

router.get("/user/:userId", getUserMessages);

// ==========================================
// Get Conversation
// ==========================================

router.get("/conversation/:conversationId", getConversation);

// ==========================================
// Mark Read
// ==========================================

router.patch("/conversation/:conversationId/read", markConversationRead);

module.exports = router;
