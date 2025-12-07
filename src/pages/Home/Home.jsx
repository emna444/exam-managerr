import React from "react";
import { motion } from "framer-motion";
import { FaChalkboardTeacher, FaUserGraduate, FaChartBar } from "react-icons/fa"; // Import icons
import SignUp from "../SignUp/SignUp";

const floatingBubbleVariants = {
  animate: {
    y: [0, -20, 0], // Moves up and down
    x: [0, 10, 0], // Moves slightly sideways
    transition: {
      repeat: Infinity,
      repeatType: "reverse",
      duration: 6, // Duration of the animation
      ease: "easeInOut",
    },
  },
};

const Home = () => {
  return (
    <div className="min-h-screen bg-[#141617] font-poppins overflow-x-hidden flex flex-col items-center justify-center relative">
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-blue-700/20 to-purple-500/10 blur-[120px] -top-[400px] -right-[200px]"></div>
        <div className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-blue-500/20 to-indigo-500/10 blur-[120px] -bottom-[400px] -left-[200px]"></div>

        {/* Floating Bubbles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white/10 rounded-full blur-lg"
            style={{
              width: `${Math.random() * 40 + 20}px`, // Random width
              height: `${Math.random() * 40 + 20}px`, // Random height
              top: `${Math.random() * 100}%`, // Random vertical position
              left: `${Math.random() * 100}%`, // Random horizontal position
            }}
            variants={floatingBubbleVariants}
            animate="animate" // Apply the animation
          ></motion.div>
        ))}
      </div>

      {/* Title Section */}
      <motion.div
        className="relative z-10 text-center mb-12 hover:scale-105 transition-transform duration-300"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className="text-5xl md:text-6xl font-extrabold text-blue-100">
          Welcome to <span className="text-purple-400">Exam Craft</span>
        </h1>
        <p className="text-lg md:text-xl text-blue-300 mt-4 max-w-2xl mx-auto">
          The ultimate platform for managing exams, empowering teachers, and elevating students.
        </p>
      </motion.div>

      {/* Main Content */}
      <div className="flex flex-col md:flex-row gap-12 z-10 w-full max-w-6xl items-start justify-center">
        {/* Left: Features Headlines */}
        <div className="flex flex-col gap-8 w-full md:w-1/2">
          <motion.div
            className="flex items-center gap-4 hover:scale-105 transition-transform duration-300"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
              <FaChalkboardTeacher className="text-purple-400 text-2xl" /> {/* Teacher Icon */}
            </div>
            <h2 className="text-3xl font-extrabold text-blue-100">Empower Teachers</h2>
          </motion.div>
          <p className="text-blue-300 text-lg">
            Create and manage exams effortlessly, analyze results, and communicate with students.
          </p>

          <motion.div
            className="flex items-center gap-4 hover:scale-105 transition-transform duration-300"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
              <FaUserGraduate className="text-blue-400 text-2xl" /> {/* Student Icon */}
            </div>
            <h2 className="text-3xl font-extrabold text-blue-100">Elevate Students</h2>
          </motion.div>
          <p className="text-blue-300 text-lg">
            Take exams easily, track progress, and get instant results in a seamless experience.
          </p>

          <motion.div
            className="flex items-center gap-4 hover:scale-105 transition-transform duration-300"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center">
              <FaChartBar className="text-indigo-400 text-2xl" /> {/* Results Icon */}
            </div>
            <h2 className="text-3xl font-extrabold text-blue-100">Instant Results</h2>
          </motion.div>
          <p className="text-blue-300 text-lg">
            Both teachers and students can access results instantly with detailed analytics.
          </p>
        </div>

        {/* Right: Signup Form */}
        <motion.div
          className="w-full md:w-1/2 flex justify-center hover:scale-105 transition-transform duration-300"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <div className="backdrop-blur-md bg-blue-950/80 border border-blue-800 rounded-2xl shadow-2xl p-8 w-full max-w-sm">
            <SignUp variant="home" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;