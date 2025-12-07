const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }], // Array of options
  correctAnswer: { type: String, required: true }, // Correct answer
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  subject: { type: String, required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  questions: [questionSchema], // Array of questions
  completedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Students who completed the exam
  submissions: [
    {
      student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      answers: [
        {
          questionText: { type: String, required: true },
          answer: [{ type: String, required: true }],
        },
      ],
      score: { type: Number, required: true },
    },
  ],
});

module.exports = mongoose.model("Exam", examSchema);