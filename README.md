# 💬 DeraChat

> A production-grade real-time chat application built as a Final Year B.Tech Major Project (2026)

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-6366f1?style=flat-square)](https://mongodb.com)
[![Socket.io](https://img.shields.io/badge/WebSocket-Socket.io-010101?style=flat-square)](https://socket.io)
[![React](https://img.shields.io/badge/Frontend-React%2018-61dafb?style=flat-square)](https://react.dev)
[![Vite](https://img.shields.io/badge/Build-Vite-646cff?style=flat-square)](https://vitejs.dev)

---

## Overview

DeraChat is a full-stack real-time messaging application featuring live chat, message scheduling, mood-based UI themes, emoji reactions, a collaborative real-time whiteboard, and online presence detection — all built without any third-party chat SDK.

---

## Features

### Messaging
- ✅ Real-time chat via WebSocket (Socket.io)
- ✅ Message history persisted in MongoDB
- ✅ Typing indicator (live, per-conversation)
- ✅ Emoji picker with 24+ emojis
- ✅ Message reactions (hover to react, synced live)
- ✅ Message search with keyword highlighting
- ✅ Unread message badges per contact
- ✅ Last message preview in sidebar

### Message Scheduling ⏰
- ✅ Schedule any message for a future date/time
- ✅ Scheduled messages stored in DB, delivered automatically via Socket.io
- ✅ Cancel pending scheduled messages from the sidebar
- ✅ Visual indicator on scheduled message bubbles

### Mood Themes 🎨
- ✅ 5 built-in themes: Indigo, Ocean, Sunset, Forest, Midnight (dark)
- ✅ Instant switching from Dashboard with CSS variable system
- ✅ Theme persisted across sessions via localStorage

### Collaborative Whiteboard 🖌
- ✅ Real-time drawing sync — both users draw simultaneously
- ✅ Remote cursor tracking (see where your partner is drawing)
- ✅ 8-color palette + pen/eraser tools + adjustable brush size
- ✅ Clear canvas (synced to all users in room)
- ✅ Download whiteboard as PNG
- ✅ Per-conversation whiteboard rooms

### Users & Presence
- ✅ JWT-based register/login
- ✅ Online/offline status with real-time updates
- ✅ Contact list sorted by online status + recent messages
- ✅ Sidebar contact search

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | UI framework + dev server |
| Styling | Pure CSS (CSS Variables) | 5 mood themes, responsive layout |
| Routing | React Router v6 | Client-side navigation |
| HTTP | Axios | REST API calls |
| WebSocket | Socket.io Client | Real-time events |
| Backend | Node.js + Express.js | REST API server |
| Real-time | Socket.io Server | WebSocket hub |
| Database | MongoDB + Mongoose | Data persistence |
| Auth | JWT + bcryptjs | Secure authentication |

---

## Project Structure

```
derachat/
├── client/                          # React Frontend (Vite)
│   ├── index.html
│   ├── vite.config.js               # Proxy /api → localhost:5000
│   ├── package.json
│   └── src/
│       ├── main.jsx                 # Entry point + theme init
│       ├── App.jsx                  # Router + AuthProvider
│       ├── components/
│       │   ├── Navbar.jsx           # Top navigation bar
│       │   ├── Sidebar.jsx          # Contact list + scheduled msgs
│       │   ├── ChatBox.jsx          # Chat UI + emoji + scheduler
│       │   ├── MessageBubble.jsx    # Bubble + reactions + highlight
│       │   └── Loader.jsx           # Branded loading screen
│       ├── pages/
│       │   ├── Login.jsx            # Sign in page
│       │   ├── Register.jsx         # Sign up page
│       │   ├── Dashboard.jsx        # Home + theme picker + contacts
│       │   ├── Chat.jsx             # Chat page with sidebar
│       │   ├── Whiteboard.jsx       # Collaborative canvas
│       │   └── NotFound.jsx         # 404 page
│       ├── context/
│       │   └── AuthContext.jsx      # Global auth state
│       ├── hooks/
│       │   └── useSocket.jsx        # Socket.io singleton hook
│       ├── routes/
│       │   └── AppRoutes.jsx        # Protected + public routes
│       ├── services/
│       │   ├── api.js               # Axios instance with auth header
│       │   ├── authService.js       # Register/login API calls
│       │   └── messageService.js    # Message API calls
│       └── styles/
│           └── index.css            # Design system + 5 CSS themes
│
├── server/                          # Node.js Backend
│   ├── server.js                    # Express + Socket.io init
│   ├── package.json
│   ├── .env                         # Environment variables
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── models/
│   │   ├── User.js                  # User schema (username, email, pw, isOnline)
│   │   └── Message.js               # Message schema (scheduledAt, reactions, delivered)
│   ├── controllers/
│   │   ├── authController.js        # register, login, getMe
│   │   ├── messageController.js     # getMessages, sendMessage, getScheduled, deleteScheduled
│   │   └── userController.js        # getAllUsers, getUserById
│   ├── routes/
│   │   ├── auth.js                  # POST /api/auth/register|login, GET /me
│   │   ├── messages.js              # GET|POST /api/messages, scheduled CRUD
│   │   └── users.js                 # GET /api/users
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT protect middleware
│   │   └── errorMiddleware.js       # Global error handler
│   ├── sockets/
│   │   └── socketHandler.js         # All real-time events
│   └── utils/
│       └── generateToken.js         # JWT sign utility
│
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd derachat
```

### 2. Backend setup
```bash
cd server
npm install
```

Your `server/.env` file:
```env
PORT=5000
JWT_SECRET=derachat_super_secret_key_2026
MONGO_URI=mongodb://127.0.0.1:27017/derachat
CLIENT_URL=http://localhost:5173
```

### 3. Frontend setup
```bash
cd ../client
npm install
```

### 4. Run the project

**Terminal 1 — MongoDB**
```bash
mongod
```

**Terminal 2 — Backend**
```bash
cd server
npm run dev
# Running at http://localhost:5000
```

**Terminal 3 — Frontend**
```bash
cd client
npm run dev
# Running at http://localhost:5173
```

---

## Demo Guide (For Panel Presentation)

To demonstrate real-time features with multiple users on a single machine:

1. Open **Chrome** → register as `alice@test.com`
2. Open **Firefox** → register as `bob@test.com`
3. Open **Microsoft Edge** → register as `charlie@test.com`

Each browser maintains its own session. You'll see:
- Green online dots appear when each user connects
- Messages delivered instantly across browsers
- Typing `...` indicator appearing before the message is sent
- Emoji reactions appearing simultaneously
- Whiteboard strokes appearing live on the other screen
- Remote cursor labels showing who is drawing where

### Key demo moments for the panel:
| Action | What to show |
|--------|-------------|
| Register 3 users | Dashboard shows all contacts with online dots |
| Send a message | It appears in the other browser instantly, no page refresh |
| Start typing | The typing indicator appears before you hit send |
| React to a message | Emoji pill appears on both screens live |
| Schedule a message | Set it 1 minute ahead, watch it auto-deliver |
| Open whiteboard | Both users draw simultaneously, see each other's cursor |
| Switch theme | Instant theme change — show all 5 moods |

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Yes | Get current user |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | Yes | All users except self |
| GET | `/api/users/:id` | Yes | Single user |

### Messages
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/messages/:userId` | Yes | Conversation history |
| POST | `/api/messages` | Yes | Send or schedule message |
| GET | `/api/messages/scheduled` | Yes | My pending scheduled messages |
| DELETE | `/api/messages/scheduled/:id` | Yes | Cancel a scheduled message |

### Socket.io Events
| Event | Direction | Description |
|-------|-----------|-------------|
| `sendMessage` | Client → Server | Deliver a message to recipient |
| `receiveMessage` | Server → Client | Incoming message |
| `typing` | Bidirectional | Typing indicator |
| `reaction` | Bidirectional | Message emoji reaction |
| `onlineUsers` | Server → Client | Updated online user ID list |
| `scheduledDelivered` | Server → Client | Scheduled message was sent |
| `join-whiteboard` | Client → Server | Join a whiteboard room |
| `whiteboard-data` | Bidirectional | Drawing stroke data |
| `whiteboard-clear` | Bidirectional | Clear the canvas |
| `whiteboard-cursor` | Bidirectional | Live cursor position |

---

## Architecture

```
Browser (React + Vite)
        │
        ├── REST (Axios) ──────────────► Express.js
        │                                    │
        └── WebSocket (Socket.io) ──────►  Socket.io Server
                                               │
                                         MongoDB (Mongoose)
```

---

## Future Enhancements

- [ ] Group chats
- [ ] File & image sharing
- [ ] Video calling (WebRTC)
- [ ] Push notifications (PWA)
- [ ] Message read receipts
- [ ] AI chat assistant integration
- [ ] Redis adapter for horizontal scaling

---

## Team

**Final Year Major Project — B.Tech CSE 2026**

Built with the MERN Stack + Socket.io WebSocket technology.
# DeraChat
