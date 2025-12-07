import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Users, GraduationCap, User, Mail } from "lucide-react";
import { io } from "socket.io-client"; // Import Socket.IO client
import { useNavigate } from "react-router-dom";

// Crée une seule connexion socket
const socket = io("http://localhost:5000", {
  transports: ["websocket"], // plus stable
});

export default function DashboardNavbar() {
  const [activeDropdown, setActiveDropdown] = useState(null); // Manage active dropdown
  const [notifications, setNotifications] = useState([]);
  const [classmates, setClassmates] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const navigate = useNavigate();


  // Fetch notifications, classmates, and teachers
  useEffect(() => {
    // Écouter les notifications en temps réel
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

    const fetchClassmates = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/classmates", {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        });
        setClassmates(response.data);
      } catch (err) {
        console.error("Error fetching classmates:", err);
      }
    };

    const fetchTeachers = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/teachers", {
          headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
        });
        setTeachers(response.data);
      } catch (err) {
        console.error("Error fetching teachers:", err);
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
    fetchClassmates();
    fetchTeachers();
    fetchUnreadMessages();

    // Cleanup
    return () => {
      socket.off("notification");
    };
  }, []);

  const handleDropdownToggle = (dropdown) => {
    setActiveDropdown((prev) => (prev === dropdown ? null : dropdown));
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    window.location.href = "/login"; // Redirect to login page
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
        {/* My Messages Button */}
        <button
          onClick={() => navigate("/student/messages")}
          className="flex items-center gap-2 hover:text-yellow-300 transition relative"
        >
          <Mail size={24} />
          <span className="hidden sm:inline">My Messages</span>
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
              {unreadMessagesCount}
            </span>
          )}
        </button>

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


        {/* Classmates */}
        <div className="relative">
          <button
            onClick={() => handleDropdownToggle("classmates")}
            className="hover:text-yellow-300 transition"
          >
            <Users size={24} />
          </button>
          {activeDropdown === "classmates" && (
            <div className="absolute right-0 mt-2 w-56 bg-white text-black rounded-xl shadow-xl p-4 z-10">
              <h3 className="font-semibold mb-2">Classmates</h3>
              <ul className="space-y-2 text-sm">
                {classmates.length > 0 ? (
                  classmates.map((classmate) => (
                    <li key={classmate._id} className="p-2 bg-gray-100 rounded-md">
                      {classmate.name}
                    </li>
                  ))
                ) : (
                  <li className="p-2 text-gray-500">No classmates found</li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Teachers */}
        <div className="relative">
          <button
            onClick={() => handleDropdownToggle("teachers")}
            className="hover:text-yellow-300 transition"
          >
            <GraduationCap size={24} />
          </button>
          {activeDropdown === "teachers" && (
            <div className="absolute right-0 mt-2 w-56 bg-white text-black rounded-xl shadow-xl p-4 z-10">
              <h3 className="font-semibold mb-2">Teachers</h3>
              <ul className="space-y-2 text-sm">
                {teachers.length > 0 ? (
                  teachers.map((teacher) => (
                    <li key={teacher._id} className="p-2 bg-gray-100 rounded-md">
                      {teacher.name}
                    </li>
                  ))
                ) : (
                  <li className="p-2 text-gray-500">No teachers found</li>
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