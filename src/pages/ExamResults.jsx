import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";

const ExamResults = () => {
  const { examId } = useParams(); // Get the exam ID from the URL
  const [examTitle, setExamTitle] = useState("");
  const [completedStudents, setCompletedStudents] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExamResults = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch(
          `http://localhost:5000/api/exams/${examId}/results`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setExamTitle(data.examTitle);
          setCompletedStudents(data.completedStudents);
          setPendingStudents(data.pendingStudents);
        } else {
          console.error("Failed to fetch exam results");
        }
      } catch (err) {
        console.error("Error fetching exam results:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExamResults();
  }, [examId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e293b] to-[#0f172a] text-white p-6">
      {loading ? (
        <p className="text-center text-lg">Loading results...</p>
      ) : (
        <motion.div
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-3xl font-bold text-center mb-6">
            Results for: <span className="text-purple-400">{examTitle}</span>
          </h1>

          {/* Completed Students */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-green-400 mb-4">
              Students Who Completed the Exam
            </h2>
            {completedStudents.length > 0 ? (
              <ul className="space-y-4">
                {completedStudents.map((student, index) => (
                  <li
                    key={index}
                    className="bg-blue-800/50 p-4 rounded-lg shadow"
                  >
                    <p className="font-bold text-lg">{student.name}</p>
                    <p className="text-gray-400">Score: {student.score}</p>
                    <ul className="mt-2 space-y-1">
                      {student.answers.map((answer, i) => (
                        <li key={i} className="text-blue-300">
                          <span className="font-bold">Q{i + 1}:</span>{" "}
                          {answer.answer.join(", ")}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">No students have completed the exam yet.</p>
            )}
          </div>

          {/* Pending Students */}
          <div>
            <h2 className="text-2xl font-bold text-red-400 mb-4">
              Students Who Haven't Completed the Exam
            </h2>
            {pendingStudents.length > 0 ? (
              <ul className="space-y-2">
                {pendingStudents.map((student, index) => (
                  <li
                    key={index}
                    className="bg-blue-800/50 p-4 rounded-lg shadow"
                  >
                    {student.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">All students have completed the exam.</p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ExamResults;