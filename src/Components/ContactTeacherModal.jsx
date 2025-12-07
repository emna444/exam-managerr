import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, UserPlus } from "lucide-react";

export default function ContactTeacherModal({ onClose }) {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch teachers list
    const fetchTeachers = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch("http://localhost:5000/api/teachers", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setTeachers(data);
      } catch (error) {
        console.error("Error fetching teachers:", error);
      }
    };

    fetchTeachers();
  }, []);

  const handleSendMessage = async () => {
    if (!selectedTeacher || !message.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: selectedTeacher._id,
          content: message,
        }),
      });

      if (response.ok) {
        alert("Message sent successfully!");
        setMessage("");
        onClose();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-xl shadow-2xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <UserPlus className="mr-2" /> Contact a Teacher
        </h2>

        {/* Teacher Selection */}
        <div className="mb-4">
          <label className="text-blue-300 text-sm mb-2 block">
            Select Teacher:
          </label>
          <select
            value={selectedTeacher?._id || ""}
            onChange={(e) => {
              const teacher = teachers.find((t) => t._id === e.target.value);
              setSelectedTeacher(teacher);
            }}
            className="w-full bg-blue-900/50 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 border border-blue-700"
          >
            <option value="">-- Choose a teacher --</option>
            {teachers.map((teacher) => (
              <option key={teacher._id} value={teacher._id}>
                {teacher.name}
              </option>
            ))}
          </select>
        </div>

        {/* Message Input */}
        <div className="mb-6">
          <label className="text-blue-300 text-sm mb-2 block">Message:</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            rows={5}
            className="w-full bg-blue-900/50 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 border border-blue-700 resize-none placeholder-gray-400"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleSendMessage}
            disabled={!selectedTeacher || !message.trim() || loading}
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg hover:from-purple-500 hover:to-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold"
          >
            <Send size={18} />
            {loading ? "Sending..." : "Send Message"}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
