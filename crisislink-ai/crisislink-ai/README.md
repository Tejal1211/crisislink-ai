# 🚨 CrisisLink AI — Smart Emergency Response Platform

> **Hackathon 2025 — Rapid Crisis Response: Open Innovation**
>
> A full-stack, AI-powered emergency response platform connecting victims, responders, and administrators in real-time.

---

## 🌟 Features

| Feature | Description |
|---|---|
| 🆘 **SOS Alerts** | One-tap emergency SOS with GPS auto-detection |
| 🤖 **AI Analysis** | Gemini AI analyzes severity, detects fake alerts, gives advice |
| 🗺️ **Live Map** | Google Maps with live responder & victim tracking |
| 📊 **Analytics** | Recharts-powered dashboards with real Firestore data |
| 🛡️ **Admin Dashboard** | Assign responders, resolve alerts, AI situation summaries |
| 💬 **Live Chat** | AI-powered emergency support chat |
| 🔐 **Auth** | Firebase Auth with Google Sign-In + email/password + roles |

---

## 🏗️ Tech Stack

**Frontend:** React (Vite) · Tailwind CSS · React Router · Axios · Recharts · Firebase SDK

**Backend:** Node.js · Express.js · Firebase Admin SDK · Multer · Helmet

**Database:** Firebase Firestore

**AI:** Google Gemini 1.5 Flash (via `@google/generative-ai`)

**Auth:** Firebase Authentication (Email/Password + Google OAuth)

**Maps:** Google Maps JavaScript API

---

## 📁 Folder Structure

```
crisislink-ai/
├── backend/
│   ├── config/
│   │   └── firebase.js          # Firebase Admin SDK init
│   ├── controllers/
│   │   ├── authController.js    # Register, login, profile
│   │   ├── emergencyController.js  # CRUD for emergencies
│   │   ├── aiController.js      # Gemini AI features
│   │   └── analyticsController.js  # Analytics aggregation
│   ├── middleware/
│   │   └── auth.js              # Token verification, admin guard
│   ├── routes/
│   │   ├── auth.js
│   │   ├── emergency.js
│   │   ├── ai.js
│   │   └── analytics.js
│   ├── server.js                # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── config/
    │   │   └── firebase.js      # Firebase client SDK
    │   ├── context/
    │   │   └── AuthContext.jsx  # Global auth state
    │   ├── services/
    │   │   └── api.js           # All Axios API calls
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── UserDashboard.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── MonitoringPage.jsx
    │   │   └── AnalyticsPage.jsx
    │   ├── components/common/
    │   │   └── Navbar.jsx
    │   ├── App.jsx              # Routes & protected routes
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Setup Guide

### Prerequisites
- Node.js v18+
- Firebase project (free tier works)
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))
- Google Maps API key (optional, for live map)

---

### Step 1 — Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Sign-in methods → Email/Password + Google
4. Enable **Firestore Database** (start in test mode)
5. Enable **Storage**

**Get Admin SDK credentials:**
- Project Settings → Service Accounts → Generate new private key
- Save the JSON file — you'll need values from it for backend `.env`

**Get client SDK config:**
- Project Settings → Your apps → Add web app
- Copy the config values for frontend `.env`

---

### Step 2 — Backend Setup

```bash
cd backend
cp .env.example .env
# Fill in your .env values (see below)
npm install
npm run dev
```

**Backend `.env` values:**
```env
PORT=5000
FRONTEND_URL=http://localhost:5173

# From Firebase Admin SDK JSON file:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_STORAGE_BUCKET=your-project.appspot.com

# From aistudio.google.com:
GEMINI_API_KEY=your-gemini-api-key
```

---

### Step 3 — Frontend Setup

```bash
cd frontend
cp .env.example .env
# Fill in your .env values
npm install
npm run dev
```

**Frontend `.env` values:**
```env
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_GOOGLE_MAPS_API_KEY=your-maps-api-key   # optional
```

---

### Step 4 — Seed Demo Data (Optional)

To test the admin dashboard immediately, register two users:

1. **Admin:** `admin@demo.com` — role: Administrator
2. **User:** `user@demo.com` — role: Citizen

Then manually change the admin user's Firestore document `role` field to `"admin"`.

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Create user (backend creates Firestore doc) |
| POST | `/api/auth/login` | Bearer Token | Sync Firebase user to Firestore |
| GET | `/api/auth/profile` | Bearer Token | Get user profile |
| POST | `/api/emergency/create` | Bearer Token | Create emergency alert |
| GET | `/api/emergency/all` | Admin only | Get all emergencies |
| GET | `/api/emergency/my` | Bearer Token | Get user's emergencies |
| PATCH | `/api/emergency/assign/:id` | Admin only | Assign responder |
| PATCH | `/api/emergency/resolve/:id` | Admin only | Resolve emergency |
| POST | `/api/ai/analyze` | Bearer Token | AI severity + advice |
| POST | `/api/ai/advice` | Bearer Token | Detailed emergency advice |
| POST | `/api/ai/translate` | Bearer Token | Translate emergency text |
| POST | `/api/ai/summary` | Bearer Token | Admin AI situation summary |
| GET | `/api/analytics` | Admin only | Analytics aggregation |
| GET | `/api/analytics/responders` | Bearer Token | Get all responders |

---

## 🌍 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub, connect to Vercel
# Add all VITE_ env vars in Vercel dashboard
```

### Backend → Render / Railway
```bash
# Push backend/ to GitHub
# Create Web Service on Render
# Set root directory: backend/
# Build command: npm install
# Start command: npm start
# Add all env vars in dashboard
```

> **Important:** After deploying backend, update `VITE_API_URL` in frontend env to your Render URL.
> Update `FRONTEND_URL` in backend env to your Vercel URL.

---

## 🔒 Security Notes

- Firebase ID tokens are verified on every backend request via `verifyToken` middleware
- Admin-only routes are guarded by `requireAdmin` middleware (checks Firestore role)
- CORS is restricted to `FRONTEND_URL` only
- Helmet.js sets secure HTTP headers
- File uploads limited to 10MB

---

## 📝 Firestore Collections

```
users/{uid}
  - id, name, email, role, createdAt, isActive

emergencies/{id}
  - id, userId, userName, userEmail
  - type, description, severity, location
  - status, responderAssigned
  - timestamp, updatedAt, resolvedAt, resolution
  - photoUrl, voiceNote

responders/{uid}
  - id, name, availability, currentEmergency
  - liveLocation: { lat, lng, updatedAt }
```

---

## 🤖 AI Features (Gemini 1.5 Flash)

1. **Severity Detection** — Analyzes text, returns severity level + score
2. **Fake Alert Detection** — Returns probability percentage
3. **Immediate Advice** — 3 actionable steps for the emergency type
4. **Admin Situation Summary** — Executive summary of all active emergencies
5. **Multi-language Translation** — Translate reports to any language
6. **Chat Support** — AI-powered emergency guidance chatbot

---

*Built with ❤️ for Hackathon 2025 — Rapid Crisis Response*
