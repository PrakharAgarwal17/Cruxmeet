# CruxMeet 🎙️

> AI-powered interview room platform — host live video interviews, capture real-time transcripts, and get AI-generated summaries automatically.

![CruxMeet Banner](https://img.shields.io/badge/CruxMeet-AI%20Interview%20Platform-6C5CE7?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![WebRTC](https://img.shields.io/badge/WebRTC-333333?style=for-the-badge&logo=webrtc&logoColor=white)

---

## 🚀 What is CruxMeet?

CruxMeet solves a real problem — interviewers waste time writing notes during live interviews. CruxMeet automatically captures the conversation, transcribes it in real-time using Groq Whisper, and generates a structured AI summary the moment the meeting ends. The interviewer can review, save, or discard the summary in one click.

---

## ✨ Features

- 🎥 **P2P Video Calling** — WebRTC-based peer-to-peer video with no media server
- 💬 **Real-time Chat** — Socket.io powered in-room messaging with history on rejoin
- 🔐 **Room Access Control** — Host approves/rejects join requests before entry
- 🎙️ **Live Transcript** — Audio captured and transcribed via Groq Whisper API
- 🤖 **AI Summary** — Groq LLM generates structured meeting summary on end
- 💾 **Save or Discard** — Host chooses to save summary; stored in Redis then MongoDB
- 📋 **Saved Summaries Dashboard** — All saved summaries accessible from home
- 🔑 **Google OAuth + Email Auth** — Login via Google or email/password with OTP
- 👤 **User Profiles** — Cloudinary-powered profile photos with bio and contact
- 🛡️ **Secure** — JWT auth, HTTP-only cookies, Helmet, CORS, rate limiting

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React.js | UI framework |
| Tailwind CSS | Styling |
| Socket.io Client | Real-time communication |
| WebRTC (Browser API) | P2P video/audio |
| Axios | HTTP requests |
| React Router v6 | Client-side routing |
| Context API | Global state management |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| Socket.io | Signaling server + real-time events |
| MongoDB + Mongoose | Primary database |
| Redis (Upstash) | Summary temporary cache |
| JWT + bcrypt | Authentication |
| Passport.js | Google OAuth 2.0 |
| Cloudinary | Profile image storage |
| Multer | File upload handling |
| Nodemailer | Email notifications |
| Groq Whisper API | Audio transcription |
| Groq LLM API | AI summary generation |
| Helmet + Rate Limit | Security |

---

## 📁 Project Structure

```
cruxmeet/
├── frontend/
│   └── src/
│       ├── api/            # Socket.io connection
│       ├── assets/         # Static files
│       ├── components/     # Reusable UI components
│       │   ├── VideoCard.jsx
│       │   ├── PopUp.jsx
│       │   └── NavBar.jsx
│       ├── contexts/       # Global state
│       │   ├── WebRTCContext
│       │   ├── TranscriptContext
│       │   ├── PopUpContext
│       │   └── ProfileContext
│       ├── hooks/          # Custom hooks
│       │   └── useWebRTC.js
│       ├── pages/          # Route pages
│       │   ├── Home.jsx
│       │   ├── Room.jsx
│       │   ├── CreateRoom.jsx
│       │   ├── JoinRoom.jsx
│       │   ├── WaitingRoom.jsx
│       │   ├── Profile.jsx
│       │   └── NotFound.jsx
│       └── services/
│           └── websocket.js
│
└── backend/
    ├── config/
    │   ├── ConnectDB.js
    │   ├── Cloudinary.js
    │   └── Passport.js
    ├── controllers/
    │   ├── auth.js
    │   ├── room.js
    │   └── profile.js
    ├── middleware/
    │   ├── isLoggedIn.js
    │   └── Multer.js
    ├── models/
    │   ├── userModel.js
    │   ├── profileModel.js
    │   ├── roomModel.js
    │   ├── chatModel.js
    │   └── summaryModel.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── roomRoutes.js
    │   └── profileRoutes.js
    ├── socket/
    │   └── socketHandler.js
    └── app.js
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account
- Redis (Upstash free tier)
- Cloudinary account
- Groq API key (free tier available)
- Google OAuth credentials

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/cruxmeet.git
cd cruxmeet
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `.env` file in `backend/`:

```env
PORT=3000
MONGODB_URI=your_mongodb_uri
SESSION_SECRET=your_session_secret
JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

REDIS_URL=your_upstash_redis_url
REDIS_TOKEN=your_upstash_redis_token

GROQ_API_KEY=your_groq_api_key
GROQ_AUDIO=https://api.groq.com/openai/v1/audio/transcriptions
GROQ_CHAT=https://api.groq.com/openai/v1/chat/completions

EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

```bash
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend
npm install
```

Create `.env` file in `frontend/`:

```env
VITE_BACKEND_URL=http://localhost:3000
```

```bash
npm run dev
```

### 4. Open in browser

```
http://localhost:5173
```

---

## 🔄 How It Works

```
Host creates room → Gets a 6-char room code
        ↓
Shares code with candidate
        ↓
Candidate enters code → Sends join request
        ↓
Host approves → Candidate enters room
        ↓
P2P video starts (WebRTC) + Chat available (Socket.io)
        ↓
Audio captured every 10s → Groq Whisper transcribes
        ↓
Host clicks "End Meeting"
        ↓
Groq LLM generates structured summary
        ↓
Host saves or discards summary
        ↓
Saved summaries visible on Home dashboard
```

---

## 🔐 Security Features

- JWT stored in **HTTP-only cookies** — not accessible via JavaScript
- **Helmet.js** — secure HTTP headers
- **CORS** — restricted to frontend origin only
- **Rate limiting** — 100 requests per 15 minutes per IP
- **bcrypt** — password hashing with 10 salt rounds
- **Input validation** — all routes validated before processing
- Room join requires **host approval** — no unauthorized entry

---

## 🌐 Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Railway |
| Database | MongoDB Atlas |
| Cache | Upstash Redis |
| Media | Cloudinary |

---

## 📸 Screenshots

> Add screenshots here after deployment

---

## 🤝 Contributing

```bash
# Fork the repo
git checkout -b feature/your-feature
git commit -m "feat: describe your change"
git push origin feature/your-feature
# Open a Pull Request
```

---

## 📄 License

MIT License — feel free to use this project for learning and portfolio purposes.

---

## 👨‍💻 Author

**Prakhar Agarwal**
- GitHub: [@PrakharAgarwal17](https://github.com/PrakharAgarwal17)

---

> Built with ❤️ to solve a real problem — no more manual interview notes.