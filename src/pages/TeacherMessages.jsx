import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import TeacherNavbar from "../Components/TeacherNavbar";
import io from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["websocket"],
});

export default function TeacherMessages() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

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
      console.log("Teacher received new message:", message);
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
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white">
      <TeacherNavbar />

      <div className="pt-24 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center gap-4"
        >
          <button
            onClick={() => navigate("/teacher-dashboard")}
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
            <h2 className="text-xl font-bold mb-4">Conversations</h2>
            {conversations.length === 0 ? (
              <p className="text-gray-400 text-center mt-10">
                No conversations yet
              </p>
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
                  Select a conversation to start messaging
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
                            ? "bg-purple-600 text-white"
                            : "bg-blue-600 text-white"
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
    </div>
  );
}
