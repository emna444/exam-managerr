const express = require("express");
const router = express.Router();
const User = require("../models/User");
const authenticate = require("../middleware/auth").authenticate;

// Get classmates for the logged-in user
router.get("/", authenticate, async (req, res) => {
  try {
    const classmates = await User.find({ classId: req.user.classId, role: "student" }).select(
      "name"
    );
    res.status(200).json(classmates);
  } catch (err) {
    console.error("Error fetching classmates:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;