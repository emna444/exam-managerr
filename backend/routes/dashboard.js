// routes/dashboard.js
const express = require('express');
const router = express.Router();
const { authenticate, authorizeRole } = require('../middleware/auth');

// Route accessible uniquement aux teachers
router.get('/teacher', authenticate, authorizeRole(['teacher']), (req, res) => {
  res.json({ message: 'Bienvenue teacher', userId: req.user.id });
});

// Route accessible uniquement aux students
router.get('/student', authenticate, authorizeRole(['student']), (req, res) => {
  res.json({ message: 'Bienvenue student', userId: req.user.id });
});

module.exports = router;
