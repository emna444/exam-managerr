import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
const navigate = useNavigate();
  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        const token = data.token;

        localStorage.setItem("authToken", token); // Store the token in localStorage
        localStorage.setItem("user", JSON.stringify(data.user)); // 👈 stocker user

         const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));
      // decoded.role -> "teacher" or "student"

      if (decoded.role === 'teacher') navigate('/teacher-dashboard');
      else navigate('/student-dashboard');
        setMessage("Login successful!");
        // Redirect to the dashboard
      } else {
        const error = await response.json();
        setMessage(`Login failed: ${error.message}`);
      }
    } catch (err) {
          console.error("Error fetching exam:", err); // Log the error

      setMessage("An error occurred. Please try again.");
    }
    console.log("Form Data:", formData);
  };

  return (
    <>
      <div className="min-h-screen bg-[#141617] font-poppins overflow-x-hidden flex items-center justify-center relative">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-blue-700/20 to-purple-500/10 blur-[120px] -top-[400px] -right-[200px]"></div>
          <div className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-500/10 blur-[120px] -bottom-[400px] -left-[200px]"></div>
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                opacity: Math.random() * 0.5 + 0.1,
              }}
              animate={{
                y: [
                  Math.random() * window.innerHeight,
                  Math.random() * window.innerHeight,
                ],
                x: [
                  Math.random() * window.innerWidth,
                  Math.random() * window.innerWidth,
                ],
              }}
              transition={{
                repeat: Infinity,
                repeatType: "reverse",
                duration: Math.random() * 20 + 10,
                ease: "easeInOut",
              }}
              className="absolute bg-white/30 rounded-full blur-sm"
              style={{
                width: `${Math.random() * 16 + 8}px`,
                height: `${Math.random() * 16 + 8}px`,
              }}
            ></motion.div>
          ))}
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="relative z-10 bg-blue-950/80 p-8 shadow-xl w-full max-w-sm border border-blue-800"
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-blue-100">
            Login
          </h2>
          <input
            type="text"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-500 hover:scale-105 transition-all shadow"
          >
            Login
          </button>
          <p className="text-sm text-center mt-4 text-blue-300">
            Don't have an account?{" "}
            <Link
              to="/home"
              className="text-blue-400 hover:text-blue-200 hover:underline transition"
            >
              Create an account
            </Link>
          </p>
        </form>

        {/* Display Message */}
        {message && (
          <p
            className={`absolute bottom-10 text-center ${
              message.includes("successful") ? "text-green-400" : "text-red-400"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </>
  );
};

export default Login;