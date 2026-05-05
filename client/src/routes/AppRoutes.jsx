import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import Chat from '../pages/Chat.jsx';
import Whiteboard from '../pages/Whiteboard.jsx';
import NotFound from '../pages/NotFound.jsx';
import Loader from '../components/Loader.jsx';

const Private = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? children : <Navigate to="/login" replace />;
};

const Public = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="/chat/:userId" element={<Private><Chat /></Private>} />
      <Route path="/whiteboard/:roomId" element={<Private><Whiteboard /></Private>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
