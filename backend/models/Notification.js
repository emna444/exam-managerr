const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // User receiving the notification
  message: { type: String, required: true }, // Notification message
  createdAt: { type: Date, default: Date.now }, // Timestamp
  isRead: { type: Boolean, default: false }, // Whether the notification has been read
});

module.exports = mongoose.model("Notification", notificationSchema);