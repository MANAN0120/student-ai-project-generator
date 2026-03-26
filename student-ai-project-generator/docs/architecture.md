# Architecture Documentation

## Overview
Student AI Project Generator is a SaaS platform designed to help students generate academic projects. It provides a project title, problem statement, technology stack, and other resources to kickstart their work.

## Technology Stack
- **Backend:** Python (FastAPI)
- **Frontend:** React + Tailwind CSS
- **Database:** SQLite (Dev) / PostgreSQL (Prod)
- **Authentication:** Email OTP
- **Payment:** Razorpay
- **AI Engine:** LLM (via API)

## Folder Structure
The project follows a standard monorepo structure:
- `backend/`: API logic and database models.
- `frontend/`: React application.
- `docs/`: Documentation.
- `scripts/`: Utility scripts.

## Data Flow
1. **User Auth:** User requests OTP -> Backend sends OTP -> User verifies -> JWT Token issued.
2. **Project Generation:** User submits criteria -> Backend prompts LLM -> LLM returns JSON -> Backend saves to DB -> Returns to User.
3. **Payment:** User initiates payment -> Razorpay Order Created -> Payment Completed -> Webhook updates DB -> Project Unlocked.

## Deployment Guide

### 1. Backend (Render)
1. Push code to GitHub.
2. Create a new **Web Service** on Render.
3. Connect your repo.
4. Set **Root Directory** to `student-ai-project-generator/backend`.
5. Set **Build Command** to `pip install -r requirements.txt`.
6. Set **Start Command** to `uvicorn app.main:app --host 0.0.0.0 --port 10000`.
7. Add Environment Variables from `.env`.

### 2. Frontend (Vercel)
1. Push code to GitHub.
2. Import project in Vercel.
3. Set **Root Directory** to `student-ai-project-generator/frontend`.
4. Vercel will auto-detect Vite.
5. Set Environment Variables not needed for basic build, but if you have custom API URL, set `VITE_API_URL`.
   - Update `student-ai-project-generator/frontend/src/services/api.js` to use `import.meta.env.VITE_API_URL` instead of hardcoded localhost if needed.

### 3. Database
- For production, replace `sqlite://` with a PostgreSQL URL (e.g., from Render/Supabase) in the `DATABASE_URL` env var.
