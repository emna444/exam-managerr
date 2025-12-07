const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const User = require("../models/User");
const { authenticate } = require("../middleware/auth");

// Get all messages for the current user (conversations)
router.get("/", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all messages where user is sender or receiver
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate("sender", "name role")
      .populate("receiver", "name role")
      .sort({ createdAt: -1 });

    // Group messages by conversation partner
    const conversations = {};
    messages.forEach((msg) => {
      const partnerId =
        msg.sender._id.toString() === userId
          ? msg.receiver._id.toString()
          : msg.sender._id.toString();

      if (!conversations[partnerId]) {
        const partner =
          msg.sender._id.toString() === userId ? msg.receiver : msg.sender;
        conversations[partnerId] = {
          partner: {
            id: partner._id,
            name: partner.name,
            role: partner.role,
          },
          lastMessage: msg,
          unreadCount: 0,
          messages: [],
        };
      }

      conversations[partnerId].messages.push(msg);

      // Count unread messages received by current user
      if (msg.receiver._id.toString() === userId && !msg.read) {
        conversations[partnerId].unreadCount++;
      }
    });

    res.json({ conversations: Object.values(conversations) });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Get conversation with a specific user
router.get("/:userId", authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    // Get all messages between these two users
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId },
      ],
    })
      .populate("sender", "name role")
      .populate("receiver", "name role")
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: otherUserId, receiver: currentUserId, read: false },
      { read: true }
    );

    // Get partner info
    const partner = await User.findById(otherUserId).select("name role");

    res.json({ messages, partner });
  } catch (error) {
    console.error("Error fetching conversation:", error);
    res.status(500).json({ error: "Failed to fetch conversation" });
  }
});

// Send a message
router.post("/send", authenticate, async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user.id;

    if (!receiverId || !content) {
      return res
        .status(400)
        .json({ error: "Receiver ID and content are required" });
    }

    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ error: "Receiver not found" });
    }

    // Create new message
    const message = new Message({
      sender: senderId,
      receiver: receiverId,
      content,
    });

    await message.save();

    // Populate sender and receiver info
    await message.populate("sender", "name role");
    await message.populate("receiver", "name role");

    // Emit Socket.IO event for real-time messaging
    const io = req.app.get("socketio");
    if (io) {
      io.emit(`message:${receiverId}`, message);
    }

    res.status(201).json({ message });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// Mark message as read
router.put("/:messageId/read", authenticate, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Only receiver can mark as read
    if (message.receiver.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    message.read = true;
    await message.save();

    res.json({ message: "Message marked as read" });
  } catch (error) {
    console.error("Error marking message as read:", error);
    res.status(500).json({ error: "Failed to mark message as read" });
  }
});

// Delete a message
router.delete("/:messageId", authenticate, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Only sender can delete
    if (message.sender.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    await Message.findByIdAndDelete(req.params.messageId);

    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ error: "Failed to delete message" });
  }
});

module.exports = router;
