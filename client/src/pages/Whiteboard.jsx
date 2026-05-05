import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket, getSocket } from '../hooks/useSocket.jsx';

const COLORS = ['#6366f1','#ef4444','#f59e0b','#22c55e','#0ea5e9','#ec4899','#000000','#ffffff'];

export default function Whiteboard() {
  const { roomId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const prev = useRef({ x: 0, y: 0 });
  const cursorsRef = useRef({});

  const [color, setColor] = useState('#6366f1');
  const [size, setSize] = useState(4);
  const [tool, setTool] = useState('pen');
  const [usersOnBoard, setUsersOnBoard] = useState([]);
  const [remoteCursors, setRemoteCursors] = useState({});
  const socket = useSocket(token);

  // Init canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const data = canvas.toDataURL();
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = data;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Socket setup
  useEffect(() => {
    const sock = getSocket();
    if (!sock) return;
    sock.emit('join-whiteboard', roomId);

    const handleDraw = ({ x, y, px, py, color: c, size: s, tool: t }) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;
      ctx.beginPath();
      ctx.strokeStyle = t === 'eraser' ? '#ffffff' : c;
      ctx.lineWidth = t === 'eraser' ? s * 5 : s;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    };

    const handleClear = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const handleCursor = ({ x, y, username, userId: uid }) => {
      setRemoteCursors(prev => ({ ...prev, [uid]: { x, y, username } }));
      clearTimeout(cursorsRef.current[uid]);
      cursorsRef.current[uid] = setTimeout(() => {
        setRemoteCursors(prev => { const n = {...prev}; delete n[uid]; return n; });
      }, 3000);
    };

    const handleOnline = (list) => setUsersOnBoard(list);

    sock.on('whiteboard-data', handleDraw);
    sock.on('whiteboard-clear', handleClear);
    sock.on('whiteboard-cursor', handleCursor);
    sock.on('onlineUsers', handleOnline);

    return () => {
      sock.off('whiteboard-data', handleDraw);
      sock.off('whiteboard-clear', handleClear);
      sock.off('whiteboard-cursor', handleCursor);
      sock.off('onlineUsers', handleOnline);
    };
  }, [roomId, socket]);

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * (canvas.width / rect.width),
      y: (src.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const drawLocal = useCallback((pos) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? size * 5 : size;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.moveTo(prev.current.x, prev.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }, [color, size, tool]);

  const startDraw = useCallback((e) => {
    e.preventDefault();
    isDrawing.current = true;
    prev.current = getPos(e, canvasRef.current);
  }, []);

  const draw = useCallback((e) => {
    e.preventDefault();
    const sock = getSocket();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getPos(e, canvas);

    // Emit cursor always
    if (sock) sock.emit('whiteboard-cursor', { roomId, x: pos.x, y: pos.y, username: user?.username });

    if (!isDrawing.current) return;
    drawLocal(pos);
    if (sock) {
      sock.emit('whiteboard-data', {
        roomId,
        data: { x: pos.x, y: pos.y, px: prev.current.x, py: prev.current.y, color, size, tool },
      });
    }
    prev.current = pos;
  }, [roomId, color, size, tool, drawLocal, user]);

  const endDraw = useCallback(() => { isDrawing.current = false; }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const sock = getSocket();
    if (sock) sock.emit('whiteboard-clear', { roomId });
  };

  const downloadCanvas = () => {
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `derachat-whiteboard-${roomId}.png`;
    a.click();
  };

  return (
    <div className="page">
      <Navbar />
      <div className="whiteboard-page">
        {/* Toolbar */}
        <div className="wb-header">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
          <span className="wb-title">🎨 Whiteboard — Room: {roomId}</span>

          <div className="wb-tools">
            {/* Tools */}
            {['pen','eraser'].map(t => (
              <button key={t} className={`tool-btn ${tool === t ? 'active' : ''}`} onClick={() => setTool(t)}>
                {t === 'pen' ? '✏️ Pen' : '🧹 Eraser'}
              </button>
            ))}
            <div className="wb-separator" />

            {/* Colors */}
            {COLORS.map(c => (
              <div
                key={c} className={`wb-color-btn ${color === c ? 'active' : ''}`}
                style={{ background: c, border: c === '#ffffff' ? '2px solid #ccc' : undefined }}
                onClick={() => { setColor(c); setTool('pen'); }}
                title={c}
              />
            ))}
            <div className="wb-separator" />

            {/* Size */}
            <div className="wb-size-wrap">
              <label>Size: {size}px</label>
              <input type="range" min="1" max="30" value={size} onChange={e => setSize(Number(e.target.value))} />
            </div>
            <div className="wb-separator" />

            <button className="btn btn-ghost btn-sm" onClick={clearCanvas}>🗑 Clear</button>
            <button className="btn btn-primary btn-sm" onClick={downloadCanvas}>⬇ Save PNG</button>
          </div>

          {/* Online indicator */}
          <div className="wb-users-online">
            🟢 {usersOnBoard.length || 1} drawing
          </div>
        </div>

        {/* Canvas area */}
        <div className="wb-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="wb-canvas"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />

          {/* Remote cursors */}
          {Object.entries(remoteCursors).map(([uid, { x, y, username: uname }]) => (
            <div key={uid} className="wb-cursor" style={{ left: x, top: y }}>
              <div className="wb-cursor-dot" />
              <div className="wb-cursor-label">{uname}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
