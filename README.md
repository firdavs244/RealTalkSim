# RealTalk Simulator

AI-powered English practice platform for Uzbek learners. Practice real-world conversations with AI NPCs across 10 environments — office, airport, restaurant, hotel, hospital, job interview, shopping mall, bank, and more.

## Features

- **AI Conversation Practice** — Realistic NPC dialogues powered by GPT-4o-mini with grammar evaluation and feedback
- **10 Real-World Environments** — Office, Airport, Restaurant, Hotel, Hospital, Job Interview, Shopping Mall, Bank (A1–B1 difficulty)
- **PvP Battles** — Real-time multiplayer English battles via WebSocket
- **Vocabulary Tracker** — Spaced repetition with strength scoring, translation to Uzbek
- **Mistake Journal** — Track and review grammar mistakes with corrections
- **Gamification** — XP, levels, daily streaks, badges, daily missions, leaderboard
- **Freemium Model** — 5 free conversations/day, 2 PvP battles/day; premium unlocks unlimited access

## Tech Stack

| Layer         | Technologies                                                       |
| ------------- | ------------------------------------------------------------------ |
| **Backend**   | FastAPI, Python 3.13, async SQLAlchemy 2.0, Pydantic v2            |
| **Database**  | PostgreSQL 16, Redis 7 (cache + rate limiting)                     |
| **AI**        | OpenAI GPT-4o-mini (conversation, evaluation, scenario generation) |
| **Frontend**  | React 18, TypeScript 5.6 (strict), Vite 5, Tailwind CSS 3.4        |
| **State**     | Zustand 4.5, Axios, React Router 6                                 |
| **Real-time** | WebSocket (FastAPI + custom React hook)                            |
| **Testing**   | pytest (163 tests), Vitest (64 tests), MSW 2.7                     |
| **Infra**     | Docker Compose, nginx (reverse proxy + SPA)                        |

## Quick Start (Development)

```bash
# 1. Clone and start services
git clone <repo-url> && cd RealTalkSim
docker-compose up -d

# 2. Access the app
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs
# Health:   http://localhost:8000/health

# 3. Demo account (auto-seeded)
# Email:    demo@realtalk.uz
# Password: demo1234
```

### Manual Setup (without Docker)

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env  # Edit with your database/Redis/OpenAI credentials
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Production Deployment

```bash
# 1. Configure production secrets
cp backend/.env.production backend/.env.production.local
# Edit backend/.env.production.local — set SECRET_KEY, OPENAI_API_KEY, DB password

# 2. Deploy
chmod +x deploy.sh
./deploy.sh

# App available at http://localhost (port 80)
```

## Testing

```bash
# Backend tests (163 tests)
cd backend
pytest tests/ -v --tb=short

# Frontend tests (64 tests)
cd frontend
npx vitest run

# TypeScript check
npx tsc --noEmit
```

## Project Structure

```
RealTalkSim/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # REST endpoints (auth, conversations, pvp, vocabulary, etc.)
│   │   ├── api/ws.py        # WebSocket endpoint for PvP
│   │   ├── core/            # Config, security, logging, rate limiter, exceptions
│   │   ├── db/              # Session, init, seed data, migrations
│   │   ├── models/          # SQLAlchemy models (User, Scenario, Vocabulary, etc.)
│   │   ├── repositories/    # Data access layer
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   └── services/        # Business logic (AI, auth, PvP, freemium, etc.)
│   ├── tests/               # 163 tests (unit + integration + API)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # 73 React components (ui/, layout/, pvp/, etc.)
│   │   ├── pages/           # 10 page components
│   │   ├── stores/          # Zustand stores (auth, conversation, pvp, progress, etc.)
│   │   ├── services/        # API client layer (Axios)
│   │   ├── hooks/           # Custom hooks (useMediaQuery, usePvPWebSocket, etc.)
│   │   └── constants/       # Routes, config
│   ├── tests/               # 64 Vitest tests
│   ├── Dockerfile           # Multi-stage: node build → nginx serve
│   └── nginx.conf           # Reverse proxy + SPA fallback + WebSocket
├── docker-compose.yml       # Development
├── docker-compose.prod.yml  # Production
├── deploy.sh                # One-click deploy script
└── progress/                # Sprint logs and architecture docs
```

## API Endpoints

| Method | Endpoint                             | Description                  |
| ------ | ------------------------------------ | ---------------------------- |
| POST   | `/api/v1/auth/register`              | User registration            |
| POST   | `/api/v1/auth/login`                 | Login (returns JWT)          |
| GET    | `/api/v1/scenarios`                  | List practice scenarios      |
| POST   | `/api/v1/conversations/start`        | Start AI conversation        |
| POST   | `/api/v1/conversations/{id}/respond` | Send message to AI           |
| POST   | `/api/v1/conversations/{id}/end`     | End session + get evaluation |
| GET    | `/api/v1/vocabulary/words`           | User's vocabulary list       |
| GET    | `/api/v1/mistakes`                   | User's mistake journal       |
| POST   | `/api/v1/translate`                  | Translate text to Uzbek      |
| POST   | `/api/v1/pvp/queue`                  | Join PvP matchmaking         |
| WS     | `/ws/pvp/{battle_id}`                | PvP battle WebSocket         |
| GET    | `/api/v1/progress/dashboard`         | User stats + progress        |
| GET    | `/api/v1/progress/leaderboard`       | Global leaderboard           |
| GET    | `/api/v1/missions/daily`             | Today's daily missions       |
| GET    | `/health`                            | Health check                 |

## Demo Script

1. **Login** → Use `demo@realtalk.uz` / `demo1234`
2. **Dashboard** → See stats (Level 5, 1250 XP, 7-day streak), daily missions, leaderboard preview
3. **Practice** → Pick "First Day at Work" (A1 Office) → chat with Sarah Chen → get grammar feedback
4. **Vocabulary** → Browse learned words with Uzbek translations, filter by strength/environment
5. **Mistakes** → Review grammar corrections from past conversations
6. **Leaderboard** → See ranking among 10+ users
7. **PvP** → Join queue → battle another player in real-time English practice

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for all configuration options.

## License

MIT
