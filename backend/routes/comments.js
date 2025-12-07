const express = require("express");
const router = express.Router();
const Comment = require("../models/Comment");
const authenticate = require("../middleware/auth").authenticate;
// Update a comment
router.put("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    // Find the comment by ID
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if the logged-in user is the owner of the comment
    if (comment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only update your own comments" });
    }

    // Update the comment content
    comment.content = content;
    await comment.save();

    res.status(200).json(comment);
  } catch (err) {
    console.error("Error updating comment:", err);
    res.status(500).json({ message: "Server error" });
  }
});// Delete a comment
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Find the comment by ID
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if the logged-in user is the owner of the comment
    if (comment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    // Delete the comment
    await comment.remove();

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ message: "Server error" });
  }
});
// Add a new comment
router.post("/", authenticate, async (req, res) => {
  try {
    const { content } = req.body;

    const newComment = new Comment({
      userId: req.user.id, // ID of the logged-in user
      userName: req.user.name, // Name of the logged-in user
      content
    });

    await newComment.save();
    res.status(201).json(newComment);
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all comments
router.get("/", authenticate, async (req, res) => {
  try {
    const comments = await Comment.find().sort({ createdAt: -1 });
    res.status(200).json(comments);
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;