# 🎵 MyTune - AI-Powered Gamified Music Platform

MyTune is a production-grade, full-stack music streaming and recommendation platform. It features a visually stunning, futuristic UI inspired by Spotify and Apple Music, combined with a gamified experience and a robust AI recommendation engine.

---

## 🚀 Features

### 🧠 AI/ML Recommendations
- **Hybrid Engine**: Combines content-based filtering and collaborative filtering for high-accuracy suggestions.
- **Content-Based Filtering**: Analyzes audio features (tempo, energy, danceability, valence, acousticness) using Cosine Similarity.
- **Mood-Based Discovery**: Map valence and energy to specific moods like "Happy", "Sad", "Energetic", and "Calm".
- **Switchable Modes**: Users can switch between Hybrid, Collaborative, and Content-based modes in real-time.

### 🎮 Gamification & Engagement
- **XP & Leveling System**: Earn Experience Points (XP) for interacting with the app:
  - **+5 XP** for playing a song.
  - **+15 XP** for liking a song.
  - **Listening Boosts**: Earn XP passively while listening.
- **Level Up Notifications**: Beautifully animated trophy toasts when you reach a new musical milestone.
- **Interactive Dashboard**: Track your current level and progress towards the next rank.

### 🎨 Visual & UI/UX Polish
- **Glassmorphism Design**: Blur + transparency effects for a premium "Apple-style" look.
- **Neon Aesthetic**: Purple, pink, and blue gradients with glow effects.
- **High Interactivity**: 
  - 3D hover effects on song cards.
  - Particle burst animations on "Like".
  - Animated waveforms for active tracks.
  - Smooth page transitions using Framer Motion.
- **Responsive Music Player**: A fixed bottom player with a dynamic frequency visualizer.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS v4 (Glassmorphism & Neon)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: Zustand (Global XP and Playback state)
- **API Client**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (SQLAlchemy ORM)
- **Security**: JWT Authentication (OAuth2)
- **ML Engine**: Scikit-learn (Cosine Similarity)

---

## 📂 Project Structure

```text
MyTune/
├── backend/                # FastAPI Application
│   ├── auth/               # JWT Logic
│   ├── database/           # DB Models & Seeding
│   ├── models/             # SQLAlchemy Schemas
│   ├── recommender/        # ML Logic (Hybrid Engine)
│   ├── routes/             # API Endpoints
│   └── main.py             # Entry Point
├── frontend/               # React Application
│   ├── src/
│   │   ├── components/     # UI Components (Sidebar, Player, etc.)
│   │   ├── pages/          # View Pages (Dashboard, Search, Auth)
│   │   ├── services/       # API Integration
│   │   └── store/          # Zustand State
│   └── index.html
├── Dockerfile.backend      # Backend Deployment
└── vercel.json             # Frontend Deployment
```

---

## ⚙️ Local Setup

### 1. Clone & Environment
```bash
git clone <repository-url>
cd MyTune
```

### 2. Backend Setup
```bash
# Install dependencies
pip install -r backend/requirements.txt

# Seed the database with sample tracks and a default user
python -m backend.database.seed

# Run the server
uvicorn backend.main:app --reload
```
- **API Docs**: Available at `http://localhost:8000/api/docs`

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
- **Access App**: `http://localhost:5173`

---

## 🔑 Default Credentials

To get started immediately, use the pre-seeded account:
- **Username**: `user123`
- **Password**: `password123`

---

## 🚢 Deployment

### Backend (Docker/Render)
The backend is container-ready. Use the provided `Dockerfile.backend` for deployment on Render or AWS.

### Frontend (Vercel)
Connect your repository to Vercel. Ensure you set the `VITE_API_URL` environment variable to point to your deployed backend.

---

## 💎 Bonus Features Included
- **Music Visualizer**: Dynamic bars in the player that react to playback.
- **Search System**: Instant search by artist, title, or genre.
- **Mood Picks**: Smart sections categorized by energy and valence.
- **Achievement System**: Visual feedback for user engagement.
