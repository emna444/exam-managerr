import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, MessageCircle, Minimize2 } from "lucide-react";
import io from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["websocket"],
});

export default function MessagingInterface() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef(null);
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
      console.log("New message received:", message);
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

  // Auto-refresh conversations every 5 seconds
  useEffect(() => {
    if (!isOpen) return;
    
    const interval = setInterval(() => {
      fetchConversations();
      if (selectedConversation) {
        fetchMessages(selectedConversation._id || selectedConversation.id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen, selectedConversation]);

  // Load conversations on mount
  useEffect(() => {
    if (isOpen) {
      fetchConversations();
    }
  }, [isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl z-50"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
        >
          <MessageCircle size={24} />
        </motion.button>
      )}

      {/* Messaging Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              height: isMinimized ? "60px" : "600px",
            }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-96 bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-lg shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 flex justify-between items-center">
              <h3 className="text-white font-bold">
                {selectedConversation
                  ? selectedConversation.name
                  : "Messages"}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="text-white hover:bg-white/20 p-1 rounded"
                >
                  <Minimize2 size={18} />
                </button>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setSelectedConversation(null);
                  }}
                  className="text-white hover:bg-white/20 p-1 rounded"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {!selectedConversation ? (
                  /* Conversations List */
                  <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {conversations.length === 0 ? (
                      <p className="text-gray-400 text-center mt-10">
                        No conversations yet
                      </p>
                    ) : (
                      conversations.map((conv) => (
                        <motion.div
                          key={conv.partner.id}
                          onClick={() => fetchMessages(conv.partner.id)}
                          className="bg-blue-900/50 p-3 rounded-lg cursor-pointer hover:bg-blue-900/70 transition"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex justify-between items-start">
                            <div>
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
                      ))
                    )}
                  </div>
                ) : (
                  /* Chat View */
                  <>
                    <div className="flex items-center p-3 bg-blue-900/30 border-b border-blue-800">
                      <button
                        onClick={() => setSelectedConversation(null)}
                        className="text-blue-400 hover:text-blue-300 mr-3"
                      >
                        ← Back
                      </button>
                      <div>
                        <p className="text-white font-bold">
                          {selectedConversation.name}
                        </p>
                        <p className="text-blue-300 text-xs">
                          {selectedConversation.role}
                        </p>
                      </div>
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
                            className={`max-w-[75%] p-3 rounded-lg ${
                              msg.sender._id === user.id
                                ? "bg-blue-600 text-white"
                                : "bg-purple-600 text-white"
                            }`}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {new Date(msg.createdAt).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendMessage();
                      }}
                      className="p-3 bg-blue-900/30 border-t border-blue-800 flex gap-2"
                    >
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-blue-800/50 text-white p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
                      />
                      <button
                        type="submit"
                        className="bg-purple-600 hover:bg-purple-500 p-3 rounded-lg transition"
                      >
                        <Send size={18} className="text-white" />
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
