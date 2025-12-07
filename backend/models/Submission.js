const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    studentName: String, // or studentId if you have authentication
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
    answers: [
        {
            question: String,
            answer: [String] // supports multiple choice
        }
    ],
    submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);
