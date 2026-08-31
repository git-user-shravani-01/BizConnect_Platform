const Message = require("../models/Message");

// ==========================================
// Create Message
// ==========================================

const createMessage = async (req, res) => {
  try {
    const {
      sender,
      senderType,
      receiver,
      receiverType,
      business,
      conversationId,
      text,
    } = req.body;

    if (
      !sender ||
      !senderType ||
      !receiver ||
      !receiverType ||
      !conversationId ||
      !text
    ) {
      return res.status(400).json({
        success: false,
        message: "Required message fields are missing",
      });
    }

    const message = await Message.create({
      sender,
      senderType,
      receiver,
      receiverType,
      business: business || null,
      conversationId,
      text,
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
    console.error("Create Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};

// ==========================================
// Get Conversation
// ==========================================

const getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({
      conversationId,
    })
      .sort({ createdAt: 1 })
      .populate("sender", "fullName businessName profileImage logo")
      .populate("receiver", "fullName businessName profileImage logo");

    return res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error("Get Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch conversation",
    });
  }
};

// ==========================================
// Get User Messages
// ==========================================

const getUserMessages = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        {
          sender: userId,
          senderType: "User",
        },
        {
          receiver: userId,
          receiverType: "User",
        },
      ],
    })
      .sort({ createdAt: -1 })
      .populate("sender", "fullName businessName profileImage logo")
      .populate("receiver", "fullName businessName profileImage logo");

    return res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error("Get User Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user messages",
    });
  }
};

// ==========================================
// Mark Conversation Read
// ==========================================

const markConversationRead = async (req, res) => {
  try {
    const { conversationId } = req.params;

    await Message.updateMany(
      {
        conversationId,
        read: false,
      },
      {
        $set: {
          read: true,
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: "Messages marked as read",
    });
  } catch (error) {
    console.error("Mark Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update messages",
    });
  }
};

module.exports = {
  createMessage,
  getConversation,
  getUserMessages,
  markConversationRead,
};
