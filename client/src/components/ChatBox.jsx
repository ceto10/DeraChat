import React, { useState, useEffect, useRef, useCallback } from 'react';
import MessageBubble from './MessageBubble.jsx';
import { getSocket } from '../hooks/useSocket.jsx';
import { useNavigate } from 'react-router-dom';

const EMOJIS = ['😀','😂','😍','🔥','👍','❤️','😮','😢','🎉','💯','🙏','😎','🤔','👀','✨','🚀','💪','🫡','😤','🥳','😴','🤝','💡','🎯'];

export default function ChatBox({ messages, onSend, onReact, onDelete, receiverId, receiverName, isOnline }) {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeout = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { setSearchQuery(''); setSearchOpen(false); setShowEmoji(false); setShowSchedule(false); }, [receiverId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const handleTyping = ({ from, isTyping: t }) => { if (from === receiverId) setIsTyping(t); };
    const handleReaction = ({ msgId, emoji }) => { if (onReact) onReact(msgId, emoji); };
    const handleDelivered = (msg) => { /* update UI if needed */ };
    socket.on('typing', handleTyping);
    socket.on('reaction', handleReaction);
    socket.on('scheduledDelivered', handleDelivered);
    return () => { socket.off('typing', handleTyping); socket.off('reaction', handleReaction); socket.off('scheduledDelivered', handleDelivered); };
  }, [receiverId, onReact]);

  const emitTyping = (val) => {
    const s = getSocket();
    if (s) s.emit('typing', { to: receiverId, isTyping: val });
  };

  const handleChange = (e) => {
    setText(e.target.value);
    emitTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => emitTyping(false), 1500);
  };

  const handleSend = useCallback((e) => {
    e?.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim(), scheduledAt || null);
    setText(''); setScheduledAt(''); setShowSchedule(false); setShowEmoji(false);
    emitTyping(false);
  }, [text, scheduledAt, onSend]);

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) handleSend(e); };
  const insertEmoji = (emoji) => { setText(t => t + emoji); inputRef.current?.focus(); };

  const displayed = searchQuery
    ? messages.filter(m => m.content?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const minSchedule = new Date(Date.now() + 60000).toISOString().slice(0, 16);

  return (
    <div className="chatbox">
      {/* Header */}
      <div className="chatbox-header">
        <button className="icon-btn" onClick={() => navigate('/dashboard')} title="Back">←</button>
        <div className="avatar sm">{receiverName?.[0]?.toUpperCase()}</div>
        <div className="header-info">
          <div className="header-name">{receiverName}</div>
          <div className={`header-status ${isOnline ? 'online' : ''}`}>{isOnline ? 'Active now' : 'Offline'}</div>
        </div>
        <div className="header-actions">
          <button className={`icon-btn ${searchOpen ? 'active' : ''}`} title="Search" onClick={() => { setSearchOpen(s => !s); setSearchQuery(''); }}>🔍</button>
          <button className={`icon-btn ${showSchedule ? 'active' : ''}`} title="Schedule message" onClick={() => { setShowSchedule(s => !s); setShowEmoji(false); }}>⏰</button>
          <button className="icon-btn" title="Open whiteboard" onClick={() => navigate(`/whiteboard/${receiverId}`)}>🎨</button>
        </div>
      </div>

      {/* Message search */}
      {searchOpen && (
        <div className="msg-search-bar">
          <input autoFocus type="text" placeholder="Search messages..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          {searchQuery && <span className="search-count">{displayed.length} result{displayed.length !== 1 ? 's' : ''}</span>}
        </div>
      )}

      {/* Messages */}
      <div className="chatbox-messages">
        {!searchQuery && displayed.length === 0 && (
          <div className="chat-start-hint">
            <div className="avatar lg">{receiverName?.[0]?.toUpperCase()}</div>
            <h3>Start a conversation</h3>
            <p>Send a message to <strong>{receiverName}</strong> to get started. They'll receive it instantly!</p>
          </div>
        )}
        {searchQuery && displayed.length === 0 && <div className="no-results">No messages match "{searchQuery}"</div>}
        {displayed.map((m, i) => (
          <MessageBubble key={m._id || i} message={m} highlight={searchQuery} onReact={emoji => onReact && onReact(m._id || m.tempId, emoji)} onDelete={onDelete} />
        ))}
        {isTyping && (
          <div className="typing-row">
            <div className="avatar xs">{receiverName?.[0]?.toUpperCase()}</div>
            <div className="typing-indicator"><span /><span /><span /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Emoji tray */}
      {showEmoji && (
        <div className="emoji-tray">
          {EMOJIS.map(e => <button key={e} className="emoji-btn" onClick={() => insertEmoji(e)}>{e}</button>)}
        </div>
      )}

      {/* Schedule panel */}
      {showSchedule && (
        <div className="schedule-panel">
          <label>📅 Schedule for:</label>
          <input type="datetime-local" value={scheduledAt} min={minSchedule} onChange={e => setScheduledAt(e.target.value)} />
          {scheduledAt && (
            <div className="schedule-badge">
              ⏰ Will send {new Date(scheduledAt).toLocaleString()}
              <button style={{background:'none',border:'none',cursor:'pointer',color:'inherit'}} onClick={() => setScheduledAt('')}>✕</button>
            </div>
          )}
        </div>
      )}

      {/* Input bar */}
      <form className="chatbox-input" onSubmit={handleSend}>
        <button type="button" className={`icon-btn emoji-toggle ${showEmoji ? 'active' : ''}`} onClick={() => { setShowEmoji(s => !s); setShowSchedule(false); }}>😊</button>
        <input ref={inputRef} type="text" placeholder={scheduledAt ? `Scheduled: ${new Date(scheduledAt).toLocaleTimeString()}` : 'Type a message...'} value={text} onChange={handleChange} onKeyDown={handleKeyDown} autoComplete="off" />
        <button type="submit" className="send-btn" disabled={!text.trim()} title={scheduledAt ? 'Schedule message' : 'Send'}>
          {scheduledAt ? (
            <span style={{fontSize:18}}>⏰</span>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          )}
        </button>
      </form>
    </div>
  );
}
