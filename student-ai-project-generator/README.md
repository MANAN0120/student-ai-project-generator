# Student AI Project Generator

A SaaS platform for students to generate academic projects using AI.

## 🚀 Quick Start (Windows)

1. **Run Setup Script**
   ```powershell
   .\scripts\setup.ps1
   ```

2. **Start Backend**
   Open a terminal:
   ```powershell
   cd backend
   .\.venv\Scripts\Activate
   uvicorn app.main:app --reload
   ```
   Server will run at: `http://localhost:8000`

3. **Start Frontend**
   Open a new terminal:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   App will run at: `http://localhost:5173`

## Features
- **Project Generator**: AI-powered project ideas (Title, Problem Statement)
- **Freemium Model**: Free basic idea, Paid full pack.
- **Full Pack**: Includes Code, PPT Outline, Report, Viva Questions.
- **Tech Stack**: FastAPI, React, SQLite, Razorpay.

## Configuration
- Update `backend/.env` with your API keys (Razorpay, AI Provider).
- Default AI provider is `mock` (no API key needed).

## Testing
To run the automated tests:
1. Navigate to the `backend` directory.
2. Ensure your virtual environment is activated.
3. Run:
   ```powershell
   pytest
   ```

## Troubleshooting
- **Database Error**: If you see `no such table`, delete `sql_app.db` and restart the backend.
- **CORS Error**: Ensure frontend is running on `http://localhost:5173`.
- **AI Error**: Check if `AI_API_KEY` is set in `.env` or use `AI_PROVIDER="mock"`.
