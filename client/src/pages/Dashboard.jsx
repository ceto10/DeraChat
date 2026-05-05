import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../hooks/useSocket.jsx';
import api from '../services/api.js';

const THEMES = [
  { id: 'happy',    label: '😊 Happy',    emoji: '😊' },
  { id: 'sad',      label: '😢 Sad',      emoji: '😢' },
  { id: 'angry',    label: '😠 Angry',    emoji: '😠' },
  { id: 'calm',     label: '😌 Calm',     emoji: '😌' },
  { id: 'romantic', label: '🥰 Romantic', emoji: '🥰' },
];

export default function Dashboard() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('dc_theme') || 'happy');
  const navigate = useNavigate();
  const socket = useSocket(token);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dc_theme', theme);
  }, [theme]);

  useEffect(() => {
    api.get('/users').then(({ data }) => setUsers(data));
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('onlineUsers', setOnlineUsers);
    return () => socket.off('onlineUsers', setOnlineUsers);
  }, [socket]);

  const filtered = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));
  const onlineList = filtered.filter(u => onlineUsers.includes(u._id));
  const offlineList = filtered.filter(u => !onlineUsers.includes(u._id));

  return (
    <div className="page">
      <Navbar />
      <div className="dashboard">
        {/* Hero */}
        <div className="dashboard-hero">
          <div>
            <h2>Welcome back, {user?.username} 👋</h2>
            <p>{onlineList.length} contact{onlineList.length !== 1 ? 's' : ''} online right now</p>
          </div>
          <div className="hero-badge">🟢 {onlineList.length} online</div>
        </div>

        {/* Mood Theme Picker */}
        <div className="theme-panel">
          <h4>🎭 Mood Theme</h4>
          <div className="theme-options">
            {THEMES.map(t => (
              <div key={t.id} className="theme-option" onClick={() => setTheme(t.id)}>
                <div
                  className={`theme-swatch t-${t.id} ${theme === t.id ? 'active' : ''}`}
                  title={t.label}
                >
                  {t.emoji}
                </div>
                <span className="theme-label">{t.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="dash-search-wrap">
          <div className="dash-search-bar">
            <span style={{fontSize:18}}>🔍</span>
            <input
              type="text" placeholder="Search contacts..."
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Whiteboard CTA */}
        <div className="wb-cta">
          <div className="wb-cta-text">
            <h3>🎨 Collaborative Whiteboard</h3>
            <p>Draw and collaborate in real-time with anyone</p>
          </div>
          <button className="btn wb-cta-btn" onClick={() => navigate('/whiteboard/main')}>
            Open Board →
          </button>
        </div>

        {/* Online contacts */}
        {onlineList.length > 0 && (
          <div className="contact-section" style={{marginBottom:24}}>
            <div className="section-head">
              <span className="section-title">🟢 Online Now</span>
              <span className="online-pill">{onlineList.length} online</span>
            </div>
            <div className="contact-grid">
              {onlineList.map(u => (
                <ContactRow key={u._id} user={u} isOnline onClick={() => navigate(`/chat/${u._id}`)} />
              ))}
            </div>
          </div>
        )}

        {/* All contacts */}
        <div className="contact-section">
          <div className="section-head">
            <span className="section-title">All Contacts</span>
          </div>
          <div className="contact-grid">
            {offlineList.length === 0 && onlineList.length === 0 && (
              <p className="empty-state">No users found. Invite friends to join DeraChat!</p>
            )}
            {offlineList.map(u => (
              <ContactRow key={u._id} user={u} isOnline={false} onClick={() => navigate(`/chat/${u._id}`)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactRow({ user, isOnline, onClick }) {
  return (
    <div className="contact-row" onClick={onClick}>
      <div className="avatar">
        {user.username[0].toUpperCase()}
        <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
      </div>
      <div className="contact-info">
        <div className="contact-name">{user.username}</div>
        <div className="contact-sub">{isOnline ? '🟢 Active now' : '⚫ Offline'}</div>
      </div>
      <button className="btn btn-primary btn-sm start-chat-btn">Chat →</button>
    </div>
  );
}
