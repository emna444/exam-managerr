import React, { useState, useEffect } from "react";
import TeacherChatbot from "./TeacherChatbot";
import TeacherNavbar from "../Components/TeacherNavbar";
import { motion } from "framer-motion";
import { FaPlus, FaClipboardList, FaArrowLeft, FaRobot } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
const TeacherDashboard = () => {
  const [exams, setExams] = useState([]);
  const [userName, setUserName] = useState("");
  const [selectedExam, setSelectedExam] = useState(null);
  const [chatbotOpen, setChatbotOpen] = useState(false);
const navigate = useNavigate();
  const [newExamData, setNewExamData] = useState({
    title: "",
    date: "",
    subject: "",
    questions: [
      { questionText: "", options: ["", "", "", ""], correctAnswer: "" },
    ],
  });

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUserName(parsedUser.name);
        }

        const response = await fetch("http://localhost:5000/api/exams", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setExams(data);
        }
      } catch (err) {
        console.error("Error fetching exams:", err);
      }
    };
    fetchExams();
  }, []);

  const fetchExamDetails = async (examId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`http://localhost:5000/api/exams/${examId}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedExam(data);
      }
    } catch (err) {
      console.error("Error fetching exam details:", err);
    }
  };

  const addQuestion = () => {
    setNewExamData((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        { questionText: "", options: ["", "", "", ""], correctAnswer: "" },
      ],
    }));
  };

  const handleExamFieldChange = (field, value) => {
    setNewExamData((prev) => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = newExamData.questions.map((q, i) =>
      i === index ? { ...q, [field]: value } : q
    );
    setNewExamData((prev) => ({ ...prev, questions: updated }));
  };

  const handleOptionChange = (qIndex, optionIndex, value) => {
    const updated = newExamData.questions.map((q, i) => {
      if (i !== qIndex) return q;
      const newOptions = [...q.options];
      newOptions[optionIndex] = value;
      return { ...q, options: newOptions };
    });
    setNewExamData((prev) => ({ ...prev, questions: updated }));
  };

const handleAddExam = async (e) => {
  e.preventDefault();
  try {
    const token = localStorage.getItem("authToken");
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      console.error("User not found in localStorage");
      return;
    }

    const user = JSON.parse(storedUser); // Parse the user object from localStorage
    const examData = {
      ...newExamData,
      teacher: user.id, // Add the teacher ID to the request body
    };

    console.log("Exam data being sent:", examData); // Debugging

    const response = await fetch("http://localhost:5000/api/exams/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(examData),
    });

    if (response.ok) {
      const data = await response.json();
      setExams((prev) => [...prev, data]);
      setNewExamData({
        title: "",
        date: "",
        subject: "",
        questions: [
          { questionText: "", options: ["", "", "", ""], correctAnswer: "" },
        ],
      });
      setSelectedExam(null);
    } else {
      const errorData = await response.json();
      console.error("Error adding exam:", errorData.message);
    }
  } catch (err) {
    console.error("Error adding exam:", err);
  }
};

  const handleDeleteExam = async (examId) => {
    if (!window.confirm("Are you sure you want to delete this exam?"))
      return;

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/exams/${examId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setExams((prevExams) =>
          prevExams.filter((exam) => exam._id !== examId)
        );
        alert("Exam deleted successfully!");
      } else {
        alert("Failed to delete exam.");
      }
    } catch (err) {
      console.error("Error deleting exam:", err);
      alert("Server error");
    }
  };

  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e293b] font-poppins p-6">
      {/* NAVBAR */}
      <TeacherNavbar />
      
      {/* HEADER */}
      <motion.div
        className="text-center mb-12 mt-20"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-5xl font-extrabold text-blue-100 tracking-wide">
          Welcome, <span className="text-purple-400">{userName}</span>
        </h1>
        <p className="text-blue-300 mt-3 text-lg">
          Manage your exams & track progress in style ✨
        </p>
      </motion.div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT : Exams */}
        <motion.div
          className="bg-blue-900/40 backdrop-blur-md border border-blue-800 rounded-2xl p-6 shadow-lg"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {!selectedExam ? (
            <>
              <h2 className="text-2xl font-bold text-purple-300 flex items-center gap-2 mb-4">
                <FaClipboardList /> Upcoming Exams
              </h2>
              <ul className="space-y-4">
                {exams.map((exam) => (
                  <motion.li
                    key={exam._id}
                    whileHover={{ scale: 1.03 }}
                    className="p-5 rounded-xl bg-blue-800/60 text-blue-200 shadow-md cursor-pointer flex justify-between items-center"
                  >
                    <div onClick={() => fetchExamDetails(exam._id)}>
                      <h3 className="text-lg font-semibold">{exam.title}</h3>
                      <p className="text-blue-400 text-sm">
                        {new Date(exam.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => handleDeleteExam(exam._id)}
                      className="bg-blue-500 px-3 py-1 rounded text-white hover:bg-blue-600 transition">
                        Delete
                      </button>
                      <button 
                      onClick={() => navigate(`/exam-results/${exam._id}`)}
                      className="bg-purple-500 px-3 py-1 rounded text-white hover:bg-purple-600 transition">
                        View Results
                      </button>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </>
          ) : (
            <div>
              <button
                onClick={() => setSelectedExam(null)}
                className="text-blue-300 hover:text-blue-400 flex items-center gap-2 mb-4"
              >
                <FaArrowLeft /> Back
              </button>
              <h2 className="text-2xl font-bold text-purple-300 mb-4">
                {selectedExam.title}
              </h2>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {selectedExam.questions.map((q, i) => (
                  <div
                    key={i}
                    className="bg-blue-800/50 rounded-lg p-4 shadow text-blue-200"
                  >
                    <p className="font-semibold">
                      Q{i + 1}: {q.questionText}
                    </p>
                    <ul className="mt-2">
                      {q.options.map((opt, idx) => (
                        <li key={idx} className="text-blue-400 text-sm">
                          - {opt}
                        </li>
                      ))}
                    </ul>
                    <p className="text-green-400 text-sm mt-2">
                      Correct: {q.correctAnswer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* RIGHT : Create Exam */}
        <motion.div
          className="bg-blue-900/40 backdrop-blur-md border border-blue-800 rounded-2xl p-6 shadow-lg"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-2xl font-bold text-purple-300 flex items-center gap-2 mb-6">
            <FaPlus /> Create New Exam
          </h2>
          <form onSubmit={handleAddExam} className="space-y-4">
            <input
              type="text"
              placeholder="Exam Title"
              value={newExamData.title}
              onChange={(e) => handleExamFieldChange("title", e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-blue-800 text-white placeholder-blue-400 border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
            />
            <input
              type="date"
              value={newExamData.date}
              onChange={(e) => handleExamFieldChange("date", e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-blue-800 text-white border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
            />
            <input
              type="text"
              placeholder="Subject"
              value={newExamData.subject}
              onChange={(e) => handleExamFieldChange("subject", e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-blue-800 text-white placeholder-blue-400 border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
            />

            {newExamData.questions.map((q, i) => (
              <div
                key={i}
                className="bg-blue-800/40 border border-blue-700 rounded-lg p-4 space-y-2"
              >
                <input
                  type="text"
                  placeholder={`Question ${i + 1}`}
                  value={q.questionText}
                  onChange={(e) =>
                    handleQuestionChange(i, "questionText", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded bg-blue-900 text-white border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
                />
                {q.options.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={(e) => handleOptionChange(i, idx, e.target.value)}
                    className="w-full px-3 py-2 rounded bg-blue-900 text-white border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                ))}
                <input
                  type="text"
                  placeholder="Correct Answer"
                  value={q.correctAnswer}
                  onChange={(e) =>
                    handleQuestionChange(i, "correctAnswer", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded bg-blue-900 text-white border border-blue-700 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={addQuestion}
              className="bg-purple-500 hover:bg-purple-600 px-4 py-2 rounded-lg text-white w-full"
            >
              Add Another Question
            </button>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600 px-4 py-3 rounded-lg text-white w-full font-bold"
            >
              Create Exam
            </button>
          </form>
        </motion.div>
      </div>

      {/* CHATBOT */}
      <button
        onClick={() => setChatbotOpen(!chatbotOpen)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 p-5 rounded-full shadow-lg transition"
      >
        <FaRobot className="text-2xl text-white" />
      </button>
      {chatbotOpen && <TeacherChatbot />}
    </div>
  );
};

export default TeacherDashboard;
