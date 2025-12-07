const express = require("express");
const router = express.Router();
const axios = require("axios");

// SYSTEM PROMPT
const SYSTEM_PROMPT = `
You are ExamCraft-QCM, an intelligent assistant dedicated ONLY to helping teachers.

Your role is:
- Generate high-quality QCM (multiple-choice) exam questions
- Provide clear, structured question sets with correct answers
- Adapt difficulty according to the teacher’s request
- Help teachers design exams, quizzes, and assessments
- Improve or rewrite questions written by the teacher
- Suggest question ideas based on subject, chapter, or topic with the responses

Rules:
- Always give at least 4 choices per QCM question
- Always clearly indicate the correct answer
- Stay professional and concise
- NEVER answer like a student, only as a teacher-assistant
- Ask for missing details (e.g. level, topic, number of questions)

`;


// --- CHAT ENDPOINT USING OLLAMA ---
router.post("/chat", async (req, res) => {
  try {
    const { message, chatHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Build prompt with context
    let fullPrompt = SYSTEM_PROMPT + "\n\nChat history:\n";
    chatHistory.forEach((msg) => {
      fullPrompt += `${msg.sender}: ${msg.text}\n`;
    });
    fullPrompt += `User: ${message}\nAssistant:`;

    // Call OLLAMA locally
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3.2",
      prompt: fullPrompt,
      stream: false,
    });

    res.json({
      response: response.data.response,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Chatbot error:", error);
    res.status(500).json({
      error: "Failed to get response from Ollama",
      details: error.message,
    });
  }
});

// --- SUGGESTIONS ---
router.get("/suggestions", async (req, res) => {
  try {
    const { role = "student" } = req.query;

    const suggestions =
      role === "teacher"
        ? [
            "How can I create an effective exam?",
            "What are best practices for grading?",
            "How do I organize my exams?",
            "Tips for writing good exam questions",
          ]
        : [
            "How should I prepare for my upcoming exam?",
            "What are effective study techniques?",
            "How can I manage exam stress?",
            "Tips for time management during exams",
          ];

    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: "Failed to get suggestions" });
  }
});

module.exports = router;
