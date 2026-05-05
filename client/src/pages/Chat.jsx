import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import ChatBox from '../components/ChatBox.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket, getSocket } from '../hooks/useSocket.jsx';
import { fetchMessages, sendMessageAPI, deleteMessageAPI } from '../services/messageService.js';
import api from '../services/api.js';

export default function Chat() {
  const { userId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [receiver, setReceiver] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unreadMap, setUnreadMap] = useState({});
  const [lastMsgMap, setLastMsgMap] = useState({});
  const socket = useSocket(token);

  useEffect(() => { api.get('/users').then(({ data }) => setUsers(data)); }, []);

  useEffect(() => {
    if (!userId) return;
    api.get(`/users/${userId}`).then(({ data }) => setReceiver(data));
    fetchMessages(userId).then(({ data }) => {
      setMessages(data);
      if (data.length) setLastMsgMap(p => ({ ...p, [userId]: data[data.length - 1] }));
      setUnreadMap(p => ({ ...p, [userId]: 0 }));
    });
  }, [userId]);

  useEffect(() => {
    if (!socket) return;
    const handleOnline = (list) => setOnlineUsers(list);
    const handleMsg = (msg) => {
      const sid = msg.sender?._id || msg.sender;
      setLastMsgMap(p => ({ ...p, [sid]: msg }));
      if (sid === userId) {
        setMessages(p => [...p, msg]);
      } else {
        setUnreadMap(p => ({ ...p, [sid]: (p[sid] || 0) + 1 }));
      }
    };
    const handleDeleted = ({ msgId, deleteFor }) => {
      if (deleteFor === 'everyone') {
        setMessages(p => p.filter(m => (m._id || m.tempId) !== msgId));
      }
    };
    socket.on('onlineUsers', handleOnline);
    socket.on('receiveMessage', handleMsg);
    socket.on('messageDeleted', handleDeleted);
    return () => {
      socket.off('onlineUsers', handleOnline);
      socket.off('receiveMessage', handleMsg);
      socket.off('messageDeleted', handleDeleted);
    };
  }, [socket, userId]);

  const handleSend = useCallback(async (content, scheduledAt) => {
    try {
      const body = { receiverId: userId, content };
      if (scheduledAt) body.scheduledAt = scheduledAt;
      const { data: msg } = await sendMessageAPI(userId, content, scheduledAt);
      if (!scheduledAt) {
        setMessages(p => [...p, msg]);
        setLastMsgMap(p => ({ ...p, [userId]: msg }));
        const sock = getSocket();
        if (sock) sock.emit('sendMessage', msg);
      }
    } catch (err) { console.error('Send failed', err); }
  }, [userId]);

  const handleDelete = useCallback(async (msgId, deleteFor) => {
    try {
      await deleteMessageAPI(msgId, deleteFor);
      if (deleteFor === 'everyone') {
        setMessages(p => p.filter(m => (m._id || m.tempId) !== msgId));
        const sock = getSocket();
        if (sock) sock.emit('deleteMessage', { msgId, deleteFor: 'everyone', to: userId });
      } else {
        setMessages(p => p.filter(m => (m._id || m.tempId) !== msgId));
      }
    } catch (err) { console.error('Delete failed', err); }
  }, [userId]);

  const handleReact = useCallback((msgId, emoji) => {
    setMessages(p => p.map(m => {
      if ((m._id || m.tempId) !== msgId) return m;
      const reactions = { ...(m.reactions || {}) };
      reactions[emoji] = (reactions[emoji] || 0) + 1;
      return { ...m, reactions };
    }));
    const sock = getSocket();
    if (sock) sock.emit('reaction', { msgId, emoji, to: userId });
  }, [userId]);

  return (
    <div className="page">
      <Navbar />
      <div className="chat-layout">
        <Sidebar users={users} onlineUsers={onlineUsers} unreadMap={unreadMap} lastMsgMap={lastMsgMap} />
        {receiver ? (
          <ChatBox
            messages={messages} onSend={handleSend} onReact={handleReact} onDelete={handleDelete}
            receiverId={userId} receiverName={receiver.username}
            isOnline={onlineUsers.includes(userId)}
          />
        ) : (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <h3>Pick a conversation</h3>
            <p>Choose a contact from the sidebar or go back to browse all your contacts.</p>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Browse Contacts</button>
          </div>
        )}
      </div>
    </div>
  );
}

