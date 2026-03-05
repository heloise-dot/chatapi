# 💬 Chat API

A real-time chat backend built with **NestJS**, **WebSockets (Socket.IO)**, **PostgreSQL**, and **JWT auth**. Supports multiple rooms, live messaging, typing indicators, presence detection, and full message history.

---

## ✨ What makes this different

| | nest-api | falcon-api | **chat-api** |
|---|---|---|---|
| Protocol | REST only | REST only | **REST + WebSockets** |
| Real-time | ❌ | ❌ | ✅ Socket.IO |
| Rooms | ❌ | ❌ | ✅ public / private / DM |
| Typing indicators | ❌ | ❌ | ✅ live |
| Presence (online/offline) | ❌ | ❌ | ✅ live |
| Message history | ❌ | ❌ | ✅ paginated |

---

## 🚀 Quick Start

### With Docker
```bash
docker-compose up
```

### Locally
```bash
npm install
cp .env.example .env
npm run start:dev
```

---

## 🔌 WebSocket Usage

Connect using any Socket.IO client:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});

// Join a room (auto-loads last 30 messages)
socket.emit('join_room', { roomId: 1 });

// Send a message
socket.emit('send_message', { roomId: 1, content: 'Hello world!' });

// Typing indicator
socket.emit('typing', { roomId: 1, isTyping: true });

// Listen for new messages
socket.on('new_message', (msg) => console.log(msg));

// Listen for typing
socket.on('user_typing', ({ user, isTyping }) => {
  console.log(`${user.name} is ${isTyping ? 'typing...' : 'done'}`);
});

// Presence events
socket.on('user_online',  ({ userId, name }) => console.log(`${name} came online`));
socket.on('user_offline', ({ userId })        => console.log(`User #${userId} went offline`));
```

---

## 📡 WebSocket Events

### Emit (client → server)
| Event | Payload | Description |
|---|---|---|
| `join_room` | `{ roomId }` | Join a room, receive history |
| `leave_room` | `{ roomId }` | Leave a room |
| `send_message` | `{ roomId, content, type? }` | Send a message |
| `typing` | `{ roomId, isTyping }` | Broadcast typing status |

### Listen (server → client)
| Event | Payload | Description |
|---|---|---|
| `connected` | `{ message, userId }` | Fired on successful auth |
| `new_message` | `{ id, content, sender, roomId, createdAt }` | New message in room |
| `room_history` | `{ roomId, messages[] }` | Last 30 messages on join |
| `room_members` | `{ roomId, members[] }` | Member list update |
| `user_joined` | `{ roomId, user }` | Someone joined |
| `user_left` | `{ roomId, user }` | Someone left |
| `user_typing` | `{ roomId, user, isTyping }` | Typing status |
| `user_online` | `{ userId, name }` | User came online |
| `user_offline` | `{ userId }` | User went offline |

---

## 📚 REST API Endpoints

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register + get JWT |
| POST | `/api/v1/auth/login` | Public | Login + get JWT |
| GET | `/api/v1/auth/me` | JWT | Current user |

### Rooms
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/rooms` | JWT | Create room |
| GET | `/api/v1/rooms` | JWT | List rooms |
| GET | `/api/v1/rooms/:id` | JWT | Get room |
| POST | `/api/v1/rooms/:id/join` | JWT | Join room |
| POST | `/api/v1/rooms/:id/leave` | JWT | Leave room |
| DELETE | `/api/v1/rooms/:id` | JWT | Delete room |

### Messages (history via REST)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/messages/room/:roomId?limit=50&offset=0` | JWT | Get message history |
| DELETE | `/api/v1/messages/:id` | JWT | Delete own message |

### Users
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/users` | JWT | List users + online status |
| GET | `/api/v1/users/:id` | JWT | Get user |

---

## 🗂 Project Structure

```
src/
├── auth/           # JWT auth (register, login, strategy)
├── users/          # User entity + service + online presence
├── rooms/          # Room entity (public/private/direct)
├── messages/       # Message entity + history + delete
├── events/         # 🔌 Socket.IO WebSocket Gateway
│   └── chat.gateway.ts   ← real-time core
└── common/
    ├── guards/     # JwtAuthGuard
    ├── decorators/ # @CurrentUser
    └── filters/    # HttpExceptionFilter
```

---

## 🌍 Environment Variables

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=chat_api
JWT_SECRET=your-secret
JWT_EXPIRES_IN=7d
```

---

## 📖 Swagger Docs

[`http://localhost:3000/api/docs`](http://localhost:3000/api/docs)

---

## 📦 Push to GitHub

```bash
cd chat-api
git init
git add .
git commit -m "initial commit: chat-api with WebSockets"
git remote add origin https://github.com/your-username/chat-api.git
git push -u origin main
```
