import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const QUICK_REACTIONS = ['👍','❤️','😂','😮','😢','🔥','🎉','💯'];

export default function MessageBubble({ message, onReact, onDelete, highlight }) {
  const { user } = useAuth();
  const isMine = (message.sender?._id || message.sender) === user._id;
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const reactions = message.reactions || {};
  const isScheduled = message.scheduledAt && !message.delivered;
  const msgId = message._id || message.tempId;
  const [showMenu, setShowMenu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const highlightText = (text) => {
    if (!highlight || !text) return text;
    const re = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(re, '<mark>$1</mark>');
  };

  const handleDelete = (type) => {
    setConfirmDelete(false);
    setShowMenu(false);
    onDelete?.(msgId, type);
  };

  return (
    <div
      className={`bubble-wrapper ${isMine ? 'mine' : 'theirs'}`}
      onMouseLeave={() => { setShowMenu(false); setConfirmDelete(false); }}
    >
      <div className="bubble-group">
        {!isMine && (
          <div className="avatar xs">{(message.sender?.username || '?')[0].toUpperCase()}</div>
        )}

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 4, flexDirection: isMine ? 'row-reverse' : 'row' }}>
          <div
            className={`bubble ${isMine ? 'bubble-mine' : 'bubble-theirs'}`}
            onMouseEnter={() => setShowMenu(true)}
          >
            <p dangerouslySetInnerHTML={{ __html: highlightText(message.content) || message.content }} />
            <div className="bubble-meta">
              {isScheduled && <span className="bubble-scheduled">⏰ Scheduled</span>}
              <span className="bubble-time">{time}</span>
            </div>
          </div>

          {showMenu && msgId && (
            <div onMouseEnter={() => setShowMenu(true)} style={{ position: 'relative', zIndex: 20 }}>
              {confirmDelete ? (
                <div className={`delete-confirm-menu ${isMine ? 'delete-menu-left' : 'delete-menu-right'}`}>
                  <div className="delete-confirm-title">Delete message?</div>
                  <button className="delete-opt" onClick={() => handleDelete('me')}>🗑 Delete for me</button>
                  {isMine && (
                    <button className="delete-opt delete-opt-everyone" onClick={() => handleDelete('everyone')}>
                      🗑 Delete for everyone
                    </button>
                  )}
                  <button className="delete-opt delete-cancel" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </div>
              ) : (
                <button
                  className="msg-del-icon"
                  title="Delete"
                  onClick={() => setConfirmDelete(true)}
                >🗑</button>
              )}
            </div>
          )}
        </div>

        <div className={`reaction-picker ${isMine ? 'left' : 'right'}`}>
          {QUICK_REACTIONS.map(e => (
            <button key={e} className="react-btn" onClick={() => onReact?.(e)}>{e}</button>
          ))}
        </div>
      </div>

      {Object.keys(reactions).length > 0 && (
        <div className={`reactions-row ${isMine ? 'mine' : ''}`}>
          {Object.entries(reactions).map(([emoji, count]) => (
            <span key={emoji} className="reaction-pill" onClick={() => onReact?.(emoji)}>
              {emoji} <span style={{fontSize:11,fontWeight:700}}>{count}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
