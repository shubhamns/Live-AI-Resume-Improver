# Live AI Resume Improver

<img width="1436" height="687" alt="image" src="https://github.com/user-attachments/assets/c5195713-d09d-4abf-a0dc-ef079a696b5a" />

<img width="1436" height="687" alt="image" src="https://github.com/user-attachments/assets/1e673948-2374-4eb8-83c1-a253e810b71f" />


A full-stack resume analyzer built with React, Tailwind CSS, Axios, Python FastAPI, and OpenAI.

## Structure

- `frontend/` React + Vite + Tailwind UI with a glassmorphism layout
- `backend/` FastAPI service with `/api/analyze` and `/api/improve`

## Environment

Frontend:

- Copy `frontend/.env.example` to `frontend/.env` if needed
- Set `VITE_API_BASE_URL=http://localhost:8000/api`

Backend:

- Copy `backend/.env.example` to `backend/.env` if needed
- Set `OPENAI_API_KEY`
- Optionally set `OPENAI_MODEL=gpt-4o-mini`

## Run

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at `http://localhost:5173`.
