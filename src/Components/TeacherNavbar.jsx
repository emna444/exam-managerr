import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, MessageSquare, User } from "lucide-react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["websocket"],
});

export default function TeacherNavbar() {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    socket.on("notification", (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    const fetchNotifications = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        });
        setNotifications(response.data);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    const fetchUnreadMessages = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get("http://localhost:5000/api/messages", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const conversations = response.data.conversations || [];
        const totalUnread = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
        setUnreadMessagesCount(totalUnread);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    fetchNotifications();
    fetchUnreadMessages();

    return () => {
      socket.off("notification");
    };
  }, []);

  const handleDropdownToggle = (dropdown) => {
    setActiveDropdown((prev) => (prev === dropdown ? null : dropdown));
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    window.location.href = "/login";
  };

  const openMessages = () => {
    window.location.href = "/teacher/messages"; // You can create a dedicated messages page
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg">
      {/* Logo */}
      <div className="text-2xl font-extrabold tracking-wide">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-300 to-white">
          Exam-Manager
        </span>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-6 relative">
        {/* Messages Button */}
        <button
          onClick={openMessages}
          className="flex items-center gap-2 hover:text-yellow-300 transition relative"
        >
          <MessageSquare size={24} />
          <span className="hidden sm:inline">My Messages</span>
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
              {unreadMessagesCount}
            </span>
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => handleDropdownToggle("notifications")}
            className="hover:text-yellow-300 transition relative"
          >
            <Bell size={24} />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </button>

          {activeDropdown === "notifications" && (
            <div className="absolute right-0 mt-2 w-64 bg-white text-black rounded-xl shadow-xl p-4 z-10">
              <h3 className="font-semibold mb-2">Notifications</h3>
              <ul className="space-y-2 text-sm max-h-64 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notification, index) => (
                    <li key={index} className="p-2 bg-gray-100 rounded-md">
                      {notification.message}
                    </li>
                  ))
                ) : (
                  <li className="p-2 text-gray-500">No notifications</li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* My Account */}
        <div className="relative">
          <button
            onClick={() => handleDropdownToggle("account")}
            className="flex items-center space-x-2 hover:text-yellow-300 transition"
          >
            <User size={24} />
            <span className="hidden sm:inline">My Profile</span>
          </button>
          {activeDropdown === "account" && (
            <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-xl shadow-xl p-4 z-10">
              <ul className="space-y-2 text-sm">
                <li
                  onClick={handleLogout}
                  className="p-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 cursor-pointer"
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
