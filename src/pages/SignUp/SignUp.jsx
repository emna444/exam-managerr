import React, { useState } from "react";  

import { motion } from 'framer-motion';
import Spline from '@splinetool/react-spline';
import { Link } from "react-router-dom";

const SignUp = ({ variant = "default" }) => {
  const [password, setPassword] = useState("");
  const [retype, setRetype] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState("student");

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (password !== retype) {
    setError("Passwords do not match");
    return;
  }

  setError("");

  const formData = {
    name: e.target[0].value, // Name
    email: e.target[1].value, // Email
    password, // Password
    role, // Role (student or teacher)
  };

  try {
    const response = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      alert("Signup successful! Please log in.");
      // Optionally redirect to the login page
      window.location.href = "/login";
    } else {
      const error = await response.json();
      setError(`Signup failed: ${error.message}`);
    }
  } catch (err) {
        console.error("Error fetching exam:", err); // Log the error

    setError("An error occurred. Please try again.");
  }
};

  // Conditional styles based on the variant
  const containerStyle =
    variant === "home"
      ? "bg-blue-900/80 border border-blue-800 rounded-2xl shadow-xl p-8"
      : "bg-blue-950/80 border border-blue-800 shadow-xl p-8";

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative z-10 w-full max-w-sm ${containerStyle}`}
    >
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-100">
        Create Account
      </h2>
      <input
        type="text"
        placeholder="FullName"
        className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      />
      <input
        type="email"
        placeholder="Email"
        className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      />
      <input
        type="password"
        placeholder="Retype Password"
        value={retype}
        onChange={(e) => setRetype(e.target.value)}
        className="mb-4 w-full px-4 py-2 border border-blue-700 bg-blue-900 text-blue-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
      />
      {error && (
        <div className="mb-4 text-red-400 text-sm text-center">{error}</div>
      )}
      <div className="mb-4">
        <label className="block text-blue-100 mb-1">I am a:</label>
        <div className="flex gap-6">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="role"
              value="student"
              checked={role === "student"}
              onChange={() => setRole("student")}
              className="accent-blue-600"
            />
            <span className="ml-2 text-blue-100">Student</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="role"
              value="teacher"
              checked={role === "teacher"}
              onChange={() => setRole("teacher")}
              className="accent-purple-600"
            />
            <span className="ml-2 text-blue-100">Teacher</span>
          </label>
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-500 hover:scale-105 transition-all shadow"
      >
        Sign Up
      </button>
      
      <div className="mt-4 text-center text-blue-200 text-sm">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold underline">
          Login
        </Link>
      </div>
    </form>
  );
};

export default SignUp;