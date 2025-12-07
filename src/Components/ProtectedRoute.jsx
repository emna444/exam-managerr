import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const token = localStorage.getItem('authToken');
  if (!token) return <Navigate to="/login" replace />;

  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));
    // vérifier expiration
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      localStorage.removeItem('authToken');
      return <Navigate to="/login" replace />;
    }
    // vérifier rôle
    if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
    return children;
  } catch (err) {
        console.error("Error fetching exam:", err); // Log the error

    localStorage.removeItem('authToken');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
