import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { FaSun, FaMoon } from "react-icons/fa";

import { FaBook, FaCheckCircle, FaClock, FaArrowRight } from "react-icons/fa";
import CommentSection from "../Components/CommentSection";
import DashboardNavbar from "../Components/NavBarStudent";
import { io } from "socket.io-client";

function StudentDashboard() {
  const [notifications, setNotifications] = useState([]); // Ajout de l'état pour les notifications
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("dark");
  const [searchTerm, setSearchTerm] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user.id;
  const userName = user.name;

useEffect(() => {   const socket = io("http://localhost:5000"); // Remplacez par l'URL de votre backend

    // Écouter les notifications
    socket.on("notification", (notification) => {
      console.log("Nouvelle notification :", notification);
      setNotifications((prev) => [notification, ...prev]);

      // Si c'est un nouvel examen, recharger la liste des examens
      if (notification.type === "exam") {
        axios
          .get("http://localhost:5000/api/exams/all", {
            headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
          })
          .then((res) => {
            setExams(res.data);
          })
          .catch((err) => console.error("Erreur lors du chargement des examens :", err));
      }
    });
  axios
    .get("http://localhost:5000/api/exams/all", {
      headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    })
    .then((res) => {
      console.log("Exams data:", res.data); // Vérifiez les données ici
      setExams(res.data);
      setLoading(false);
    })
    .catch((err) => {
      console.error("Error fetching exams:", err);
      setLoading(false);
    });
}, []);
  const loadExam = (id) => {
  axios
    .get(`http://localhost:5000/api/exams/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    })
    .then((res) => {
      const exam = res.data;
      const userSubmission = exam.submissions?.find((submission) => submission.userId === userId);
      setSelectedExam({
        ...exam,
        score: userSubmission?.score || null,
        totalQuestions: exam.questions.length,
      });
      
    })
    .catch((err) => console.error("Error loading exam:", err));
};

  const handleChange = (qIndex, option) => {
    setAnswers((prev) => ({ ...prev, [qIndex]: prev[qIndex] === option ? null : option }));
  };

const handleSubmit = () => {
  const token = localStorage.getItem("authToken");
  if (!token) return alert("You must be logged in!");

  const formattedAnswers = selectedExam.questions.map((q, index) => ({
    questionText: q.questionText,
    answer: answers[index] ? [answers[index]] : [],
  }));

  axios
    .post(
      `http://localhost:5000/api/exams/${selectedExam._id}/submit`,
      { answers: formattedAnswers },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((res) => {
      const { score } = res.data; // Only extract the score
      alert(`Exam submitted successfully! Your score: ${score}/20`);
      setSelectedExam(null);
      setAnswers({});
      setExams((prev) =>
        prev.map((exam) =>
          exam._id === selectedExam._id
            ? { ...exam, completedBy: [...exam.completedBy, userId] }
            : exam
        )
      );
    })
    .catch((err) => {
      console.error("Error submitting exam:", err);
      alert("Failed to submit exam.");
    });
};

  const completedExams = exams.filter((exam) => exam.completedBy.includes(userId));
  const pendingExams = exams.filter((exam) => !exam.completedBy.includes(userId));
  const progressPercent = exams.length === 0 ? 0 : (completedExams.length / exams.length) * 100;

  const daysUntil = (date) => {
    const diff = new Date(date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    
    <div
      className={`transition-colors duration-500 ${
        theme === "dark"
          ? "bg-gradient-to-br from-gray-900 to-gray-800 text-white"
          : "bg-gray-100 text-gray-900"
      } min-h-screen p-6`}
    >
            <DashboardNavbar />

      {/* Header */}
      <motion.div
        className="flex flex-col md:flex-row justify-between items-center mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div>
          <h1 className="text-4xl font-extrabold">
            Welcome,{" "}
            <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              {userName}
            </span>
          </h1>
          <p className="mt-2 text-lg text-gray-400">Track your exams & progress here.</p>
        </div>
 <div
  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
  className="cursor-pointer flex items-center justify-center text-2xl mt-10"
>
  {theme === "dark" ? "☼" : "☾"}
</div>
      </motion.div>

      {/* Search */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="🔍 Search exams..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-3 rounded-xl bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      {/* Stats */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="backdrop-blur-xl bg-green-500/10 rounded-xl shadow-md p-6 flex flex-col items-center">
          <FaCheckCircle className="text-green-400 text-3xl mb-2" />
          <p className="text-sm">Completed</p>
          <p className="text-2xl font-bold">{completedExams.length}</p>
        </div>
        <div className="backdrop-blur-xl bg-blue-500/10 rounded-xl shadow-md p-6 flex flex-col items-center">
          <FaClock className="text-blue-400 text-3xl mb-2" />
          <p className="text-sm">Pending</p>
          <p className="text-2xl font-bold">{pendingExams.length}</p>
        </div>
        <div className="backdrop-blur-xl bg-purple-500/10 rounded-xl shadow-md p-6 flex flex-col items-center">
          <p className="text-sm mb-2">Progress</p>
          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1 }}
              className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
            ></motion.div>
          </div>
          <p className="mt-2 font-bold">{Math.round(progressPercent)}%</p>
        </div>
      </motion.div>

      {/* Exams Grid */}
<motion.div
  className="grid grid-cols-1 md:grid-cols-3 gap-6"
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.8 }}
>
  {loading ? (
    <p className="text-gray-400 col-span-3">Loading exams...</p>
  ) : exams.length === 0 ? (
    <p className="text-gray-400 col-span-3">No exams available.</p>
  ) : (
    exams
      .filter((exam) => exam.title.toLowerCase().includes(searchTerm.toLowerCase()))
      .map((exam) => {
        const isCompleted = exam.completedBy.includes(userId);

        return (
          <motion.div
            key={exam._id}
            whileHover={{ scale: 1.05 }}
            className={`p-6 rounded-xl shadow-lg backdrop-blur-lg transition ${
              isCompleted
                ? "bg-green-500/10 border border-green-400/20"
                : "bg-blue-500/10 border border-blue-400/20"
            }`}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-bold">{exam.title}</h3>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isCompleted ? "bg-green-500 text-green-900" : "bg-blue-500 text-blue-900"
                }`}
              >
                {isCompleted ? "Completed" : "Pending"}
              </span>
            </div>
            <p className="text-gray-300 text-sm">Subject: {exam.subject}</p>
            <p className="text-gray-400 text-sm mb-3">
              Date: {new Date(exam.date).toLocaleDateString()}{" "}
              {!isCompleted && `(in ${daysUntil(exam.date)} days)`}
            </p>
            {isCompleted ? (
              <p className="text-green-400 font-bold">
                Score: {exam.userScore !== null ? `${exam.userScore}/20` : "N/A"}
              </p>
            ) : (
              <button
                onClick={() => loadExam(exam._id)}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 py-2 rounded text-sm font-semibold transition"
              >
                Take Exam <FaArrowRight />
              </button>
            )}
          </motion.div>
        );
      })
  )}
</motion.div>

      {/* Exam Modal */}
      {selectedExam && (
  <motion.div
    className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-start pt-20 z-50 overflow-auto"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3 }}
  >
    <div className="bg-gray-800 rounded-xl shadow-lg p-8 w-full max-w-3xl relative">
      <button
        onClick={() => setSelectedExam(null)}
        className="absolute top-4 right-4 text-red-400 hover:text-red-500 font-bold"
      >
        ✖
      </button>
      <h2 className="text-3xl font-bold mb-6">{selectedExam.title}</h2>
      {selectedExam.completedBy.includes(userId) ? (
        <div className="text-center">
          <p className="text-xl font-bold text-green-400 mb-4">
            You have already completed this exam.
          </p>
          <p className="text-lg text-gray-300">
            Your score: <span className="text-white">{selectedExam.score}/{selectedExam.totalQuestions}</span>
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          {selectedExam.questions.map((q, index) => (
            <div key={index} className="mb-6">
              <p className="font-semibold mb-3">
                Q{index + 1}: {q.questionText}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, i) => (
                  <label key={i} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={opt}
                      checked={answers[index] === opt}
                      onChange={() => handleChange(index, opt)}
                      required
                      className="accent-purple-500"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded text-white font-bold transition"
          >
            Submit Exam
          </button>
        </form>
      )}
    </div>
  </motion.div>
)}<div className="mb-6">
  <h2 className="text-lg font-bold mb-2">Notifications</h2>
  {notifications.length === 0 ? (
    <p className="text-gray-400">No notifications yet.</p>
  ) : (
    <ul className="space-y-2">
      {notifications.map((n, i) => (
        <li key={i} className="p-3 rounded bg-gray-700 text-sm">
          {n.message || "New notification"}
        </li>
      ))}
    </ul>
  )}
</div>


      {/* Discussion Board */}
      <motion.div
        className="mt-12 bg-gray-900 rounded-xl p-6 shadow-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}>
        <h3 className="text-2xl font-bold text-purple-400 mb-4">💬 Discussion Board</h3>
        <CommentSection
  userId={user.id}
  userName={user.name}
  role={user.role}
/>
      </motion.div>

      {/* Study Resources */}
      <motion.div
        className="backdrop-blur-lg bg-gray-800/50 rounded-xl shadow-lg p-6 mt-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="text-xl font-bold text-purple-400 mb-4 flex items-center">
          <FaBook className="mr-2" /> Study Resources
        </h2>
        <ul className="space-y-3">
          <li><a href="#" className="text-blue-400 hover:underline">📘 Math Resources</a></li>
          <li><a href="#" className="text-blue-400 hover:underline">🔬 Science Resources</a></li>
          <li><a href="#" className="text-blue-400 hover:underline">📜 History Resources</a></li>
        </ul>
      </motion.div>
    </div>
  );
}

export default StudentDashboard;
