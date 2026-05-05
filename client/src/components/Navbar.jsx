import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onChat = location.pathname.startsWith('/chat') || location.pathname.startsWith('/whiteboard');

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
        <span className="brand-dot" />
        DeraChat
      </div>
      {user && (
        <div className="navbar-right">
          {onChat && (
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
              ← Contacts
            </button>
          )}
          <span className="navbar-user">@{user.username}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/login'); }}>
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}
