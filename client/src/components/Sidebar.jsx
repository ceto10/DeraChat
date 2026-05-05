import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';

export default function Sidebar({ users, onlineUsers, unreadMap = {}, lastMsgMap = {} }) {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [search, setSearch] = useState('');
  const [scheduled, setScheduled] = useState([]);

  useEffect(() => {
    api.get('/messages/scheduled').then(({ data }) => setScheduled(data)).catch(() => {});
  }, []);

  const deleteScheduled = async (id) => {
    await api.delete(`/messages/scheduled/${id}`);
    setScheduled(s => s.filter(m => m._id !== id));
  };

  const filtered = users
    .filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aO = onlineUsers.includes(a._id) ? 1 : 0;
      const bO = onlineUsers.includes(b._id) ? 1 : 0;
      if (bO !== aO) return bO - aO;
      const at = lastMsgMap[a._id]?.createdAt || 0;
      const bt = lastMsgMap[b._id]?.createdAt || 0;
      return new Date(bt) - new Date(at);
    });

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Messages</h3>
        <span className="online-pill">{onlineUsers.length} online</span>
      </div>
      <div className="sidebar-search">
        <input type="text" placeholder="🔍 Search contacts..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <ul className="user-list">
        {filtered.length === 0 && <li className="sidebar-empty">No contacts found</li>}
        {filtered.map(u => {
          const isOnline = onlineUsers.includes(u._id);
          const isActive = u._id === userId;
          const unread = unreadMap[u._id] || 0;
          const last = lastMsgMap[u._id];
          const lastText = last?.content
            ? last.content.length > 28 ? last.content.slice(0, 28) + '…' : last.content
            : 'Tap to start chatting';
          return (
            <li key={u._id} className={`user-item ${isActive ? 'active' : ''}`} onClick={() => navigate(`/chat/${u._id}`)}>
              <div className="avatar sm">
                {u.username[0].toUpperCase()}
                <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
              </div>
              <div className="user-info">
                <div className="user-item-top">
                  <span className="contact-name" style={{fontSize:14,fontWeight:700}}>{u.username}</span>
                  {last && <span className="last-time">{new Date(last.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>}
                </div>
                <div className="user-item-bottom">
                  <span className="last-msg">{lastText}</span>
                  {unread > 0 && <span className="unread-badge">{unread}</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {scheduled.length > 0 && (
        <div className="scheduled-section">
          <h5>⏰ Scheduled ({scheduled.length})</h5>
          {scheduled.map(m => (
            <div key={m._id} className="sched-item">
              <div className="sched-item-text">
                <div className="sched-item-content">→ {m.receiver?.username}: {m.content}</div>
                <div className="sched-item-time">📅 {new Date(m.scheduledAt).toLocaleString()}</div>
              </div>
              <button className="sched-del" onClick={() => deleteScheduled(m._id)} title="Cancel">✕</button>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
