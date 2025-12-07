const express = require("express");
const router = express.Router();
const Exam = require("../models/Exam");
const authenticate = require("../middleware/auth").authenticate;
const Submission = require("../models/Submission");
const User = require("../models/User");

// ✅ Créer un examen
// routes/exams.js


router.post("/add", async (req, res) => {
  try {
    const { title, date, subject, teacher, questions } = req.body;

    if (!title || !date || !subject || !teacher || !questions) {
      return res.status(400).json({
        message: "Tous les champs sont requis (title, date, subject, teacher, questions)."
      });
    }

    const newExam = await Exam.create({ title, date, subject, teacher, questions });

    // 🔔 Notifier tous les clients connectés
    req.io.emit("notification", {
      type: "exam",
      message: `Un nouvel examen "${newExam.title}" a été ajouté !`,
      examId: newExam._id,
    });

    res.status(201).json(newExam);
  } catch (err) {
    console.error("Erreur lors de l'ajout de l'examen :", err);
    res.status(500).json({ message: "Erreur lors de l'ajout de l'examen", error: err.message });
  }
});
// OLD (teacher-only)
router.get('/', authenticate, async (req, res) => {
    try {
        const exams = await Exam.find({ teacher: req.user.id });
        res.json(exams);
    } catch (err) {
        console.error('Error fetching exams:', err);
        res.status(500).send('Server error');
    }
});

// NEW (students can see all exams without token)
router.get('/all', authenticate, async (req, res) => {
  try {
    const exams = await Exam.find(); // Fetch all exams

    console.log('User ID from token:', req.user.id, 'Type:', typeof req.user.id);

    // Add the student's score to each exam
    const examsWithScores = exams.map((exam) => {
      const userSubmission = exam.submissions.find((submission) => {
        const submissionStudentId = submission.student.toString();
        const currentUserId = req.user.id.toString();
        console.log(`Comparing: ${submissionStudentId} === ${currentUserId} = ${submissionStudentId === currentUserId}`);
        return submissionStudentId === currentUserId;
      });

      return {
        ...exam.toObject(),
        userScore: userSubmission ? userSubmission.score : null,
      };
    });

    res.json(examsWithScores);
  } catch (err) {
    console.error('Error fetching exams:', err);
    res.status(500).send('Server error');
  }
});

// ✅ Récupérer un examen spécifique
router.get('/:id', authenticate, async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }
        
        // Allow both teachers (to view their exams) and students (to take exams)
        if (req.user.role === 'teacher' && exam.teacher.toString() !== req.user.id) {
            return res.status(403).json({ message: 'You can only view your own exams' });
        }
        
        res.json(exam);
    } catch (err) {
        console.error('Error fetching exam:', err);
        res.status(500).send('Server error');
    }
});

// ✅ Ajouter une question à un examen
router.post("/:id/questions", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: "Exam not found" });

    exam.questions.push(req.body);
    await exam.save();

    res.status(200).json({ message: "Question added", exam });
  }  catch (err) {
    console.error("Error fetching exam:", err); // Log the error
    res.status(500).json({ message: "Server error" });
  }
  
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    // Ensure the exam belongs to the logged-in teacher
    if (!exam.teacher || exam.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await exam.remove();
    res.status(200).json({ message: "Exam deleted successfully" });
  } catch (err) {
    console.error("Error deleting exam:", err);
    res.status(500).json({ message: "Server error" });
  }
});


router.put("/:id", authenticate, async (req, res) => {
  try {
    const { title, date, subject, questions } = req.body;

    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    // Ensure the exam belongs to the logged-in teacher
    if (exam.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Update exam details
    if (title) exam.title = title;
    if (date) exam.date = date;
    if (subject) exam.subject = subject;
    if (questions) exam.questions = questions;

    await exam.save();
    res.status(200).json({ message: "Exam updated successfully", exam });
  } catch (err) {
    console.error("Error updating exam:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/:id/submit", authenticate, async (req, res) => {
  try {
    const { answers } = req.body;
    console.log("Answers submitted:", answers); // Debugging

    const exam = await Exam.findById(req.params.id);

    if (!exam) return res.status(404).json({ message: "Exam not found" });

    const totalQuestions = exam.questions.length;
    const bareme = 20 / totalQuestions;

    let score = 0;
    answers.forEach((answer) => {
      const question = exam.questions.find(
        (q) => q.questionText === answer.questionText
      );
      if (question && question.correctAnswer === answer.answer[0]) {
        score += bareme;
      }
    });

    console.log("Calculated score:", score); // Debugging

    exam.completedBy.push(req.user.id);
    exam.submissions.push({
      student: req.user.id,
      answers,
      score: Math.round(score * 100) / 100,
    });

    await exam.save();

    res.status(200).json({
      message: "Exam submitted successfully",
      score: Math.round(score * 100) / 100,
    });
  } catch (err) {
    console.error("Error submitting exam:", err);
    res.status(500).json({ message: "Server error" });
  }
});
// Get exam results
router.get("/:examId/results", authenticate, async (req, res) => {
  const { examId } = req.params;

  try {
    const exam = await Exam.findById(examId).populate("completedBy", "name email");
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    const allStudents = await User.find({ role: "student" });

    const completedStudents = exam.completedBy.map((student) => {
      const submission = exam.submissions.find(
        (submission) => submission.student.toString() === student._id.toString()
      );
      
      return {
        name: student.name,
        email: student.email,
        answers: submission ? submission.answers : [],
        score: submission ? submission.score : 0,
      };
    });

    const pendingStudents = allStudents.filter(
      (student) => !exam.completedBy.some((completed) => completed._id.toString() === student._id.toString())
    );

    res.status(200).json({
      examTitle: exam.title,
      completedStudents,
      pendingStudents: pendingStudents.map((student) => ({
        name: student.name,
        email: student.email,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
