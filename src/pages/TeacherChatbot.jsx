import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaPaperPlane, FaTimes } from "react-icons/fa";

export default function TeacherChatbot() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello Teacher! How can I assist you today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = user.role || "teacher";

  // Load suggestions when component mounts
  useEffect(() => {
    loadSuggestions();
  }, []);

  // Function to load suggestions from backend
  async function loadSuggestions() {
    try {
      const response = await fetch(`http://localhost:5000/api/chatbot/suggestions?role=${userRole}`);
      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error("Error loading suggestions:", error);
    }
  }

  // Function to fetch a reply from the backend chatbot API
  async function getBotReply(userInput) {
    try {
      const response = await fetch("http://localhost:5000/api/chatbot/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userInput,
          chatHistory: messages.slice(-10), // Send last 10 messages for context
          userRole: userRole,
        }),
      });

      const data = await response.json();
      return data.response || "Sorry, I couldn't process your request. Please try again.";
    } catch (error) {
      console.error("Error fetching response from chatbot API:", error);
      return "Sorry, I couldn't connect to the chatbot. Please make sure the backend server is running.";
    }
  }

  // Handle sending a message
  async function sendMessage(messageText) {
    const textToSend = messageText || input.trim();
    if (!textToSend) return;

    const userMessage = { sender: "user", text: textToSend, role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const botReply = await getBotReply(textToSend);
    setMessages((prev) => [...prev, { sender: "bot", text: botReply, role: "assistant", content: botReply }]);
    setLoading(false);
  }

  // Handle suggestion click
  function handleSuggestionClick(suggestion) {
    sendMessage(suggestion);
  }

  return (
    <motion.div
      className="fixed bottom-20 right-6 bg-gradient-to-br from-[#1e293b] to-[#0f172a] text-white w-96 h-[500px] rounded-lg shadow-lg flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Chatbot Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-t-lg flex justify-between items-center">
        <h3 className="text-lg font-bold">Teacher Chatbot</h3>
       
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <motion.div
            key={index}
            className={`p-3 rounded-lg max-w-[75%] ${
              msg.sender === "user"
                ? "bg-blue-500 self-end text-right ml-auto"
                : "bg-purple-500 self-start text-left"
            }`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {msg.text}
          </motion.div>
        ))}
        {loading && (
          <div className="italic text-gray-400 self-start">Bot is typing...</div>
        )}

        {/* Show suggestions when chat is empty */}
        {messages.length === 1 && !loading && suggestions.length > 0 && (
          <div className="space-y-2 mt-4">
            <p className="text-gray-400 text-xs text-center">Quick suggestions:</p>
            {suggestions.map((suggestion, idx) => (
              <motion.button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left p-3 bg-gray-800/50 hover:bg-gray-800 text-gray-300 text-sm rounded-lg border border-purple-500/20 hover:border-purple-500/50 transition-all"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="p-3 bg-gradient-to-r from-[#1e293b] to-[#0f172a] border-t border-blue-800 flex"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-blue-800 text-white p-2 rounded-l-lg focus:outline-none placeholder-gray-400"
        />
        <button
          type="submit"
          className="bg-purple-600 hover:bg-purple-500 p-3 rounded-r-lg flex items-center justify-center"
        >
          <FaPaperPlane />
        </button>
      </form>
    </motion.div>
  );
}