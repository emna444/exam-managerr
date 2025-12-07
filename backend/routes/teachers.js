const express = require("express");
const router = express.Router();
const User = require("../models/User");
const authenticate = require("../middleware/auth").authenticate;

// Get teachers for the logged-in user's class or school
router.get("/", authenticate, async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }).select("name");
    res.status(200).json(teachers);
  } catch (err) {
    console.error("Error fetching teachers:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;