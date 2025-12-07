import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Send, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardNavbar from "../Components/NavBarStudent";
import io from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["websocket"],
});

export default function StudentMessages() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch teachers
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
  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/messages", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  };

  // Fetch messages for selected conversation
  const fetchMessages = async (partnerId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/messages/${partnerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      setMessages(data.messages || []);
      setSelectedConversation(data.partner);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: selectedConversation._id || selectedConversation.id,
          content: newMessage,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages([...messages, data.message]);
        setNewMessage("");
        fetchConversations();
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Socket.IO listener for new messages
  useEffect(() => {
    const handleNewMessage = (message) => {
      console.log("Student received new message:", message);
      if (
        selectedConversation &&
        (message.sender._id === selectedConversation._id ||
          message.sender._id === selectedConversation.id)
      ) {
        setMessages((prev) => [...prev, message]);
      }
      fetchConversations();
    };

    socket.on(`message:${user.id}`, handleNewMessage);

    return () => {
      socket.off(`message:${user.id}`, handleNewMessage);
    };
  }, [selectedConversation, user.id]);

  // Auto-refresh conversations and messages every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversations();
      if (selectedConversation) {
        fetchMessages(selectedConversation._id || selectedConversation.id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedConversation]);

  // Load conversations on mount
  useEffect(() => {
    fetchConversations();
    fetchTeachers();
  }, []);

  // Start new conversation with teacher
  const startConversationWithTeacher = (teacher) => {
    setSelectedConversation(teacher);
    setMessages([]);
    setShowNewMessageModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white">
      <DashboardNavbar />

      <div className="pt-24 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center gap-4"
        >
          <button
            onClick={() => navigate("/student-dashboard")}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold">My Messages</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-blue-900/30 rounded-xl p-4 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Conversations</h2>
              <button
                onClick={() => setShowNewMessageModal(true)}
                className="bg-purple-600 hover:bg-purple-500 p-2 rounded-lg transition"
                title="New message"
              >
                <UserPlus size={20} />
              </button>
            </div>
            {conversations.length === 0 ? (
              <div className="text-gray-400 text-center mt-10">
                <p className="mb-4">No conversations yet.</p>
                <button
                  onClick={() => setShowNewMessageModal(true)}
                  className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-lg text-white"
                >
                  Start a conversation
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <motion.div
                    key={conv.partner.id}
                    onClick={() => fetchMessages(conv.partner.id)}
                    className={`bg-blue-900/50 p-4 rounded-lg cursor-pointer hover:bg-blue-900/70 transition ${
                      selectedConversation?.id === conv.partner.id
                        ? "ring-2 ring-purple-500"
                        : ""
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-white font-bold">
                          {conv.partner.name}
                        </p>
                        <p className="text-blue-300 text-xs">
                          {conv.partner.role}
                        </p>
                        <p className="text-gray-400 text-sm truncate mt-1">
                          {conv.lastMessage.content}
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Chat Area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 bg-blue-900/30 rounded-xl flex flex-col"
          >
            {!selectedConversation ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-gray-400 text-lg">
                  Select a conversation to view messages
                </p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-blue-800">
                  <p className="text-white font-bold text-lg">
                    {selectedConversation.name}
                  </p>
                  <p className="text-blue-300 text-sm">
                    {selectedConversation.role}
                  </p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${
                        msg.sender._id === user.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] p-3 rounded-lg ${
                          msg.sender._id === user.id
                            ? "bg-blue-600 text-white"
                            : "bg-purple-600 text-white"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage();
                  }}
                  className="p-4 border-t border-blue-800 flex gap-2"
                >
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-blue-800/50 text-white p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
                  />
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 p-3 rounded-lg transition"
                  >
                    <Send size={20} className="text-white" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* New Message Modal */}
      {showNewMessageModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setShowNewMessageModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-xl shadow-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              Start a New Conversation
            </h2>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {teachers.map((teacher) => (
                <button
                  key={teacher._id}
                  onClick={() => startConversationWithTeacher(teacher)}
                  className="w-full bg-blue-900/50 hover:bg-blue-900/70 p-4 rounded-lg text-left transition"
                >
                  <p className="text-white font-bold">{teacher.name}</p>
                  <p className="text-blue-300 text-sm">Teacher</p>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowNewMessageModal(false)}
              className="mt-6 w-full px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
            >
              Cancel
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
