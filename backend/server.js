require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");

mongoose.set("strictQuery", false);

// Import routes
const dashboardRoutes = require("./routes/dashboard");
const commentRoutes = require("./routes/comments");
const notificationsRoutes = require("./routes/notifications");
const classmatesRoutes = require("./routes/classmates");
const teachersRoutes = require("./routes/teachers");
const authRoutes = require("./routes/auth");
const examRoutes = require("./routes/exam");
const chatbotRoutes = require("./routes/chatbot");
const messagesRoutes = require("./routes/messages");

const app = express();
const server = http.createServer(app);

// ✅ Initialize Socket.IO BEFORE using it
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST"],
  },
});

// ✅ Move CORS BEFORE routes
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// Middleware
app.use(bodyParser.json());
app.use(express.json());

// Routes - NOW io is available
app.use("/api/exams", (req, res, next) => {
  req.io = io;
  next();
}, examRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/comments", (req, res, next) => {
  req.io = io;
  next();
}, commentRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/classmates", classmatesRoutes);
app.use("/api/teachers", teachersRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/messages", (req, res, next) => {
  req.app.set("socketio", io);
  next();
}, messagesRoutes);

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    // ❌ Remove useCreateIndex - deprecated
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Socket.IO logic
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("commentAdded", (data) => {
    io.emit("notification", {
      type: "comment",
      message: `A new comment has been added: "${data.text}"`,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));