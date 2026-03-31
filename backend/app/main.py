import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routes.resume import router as resume_router

load_dotenv()

frontend_origins = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in frontend_origins.split(",") if origin.strip()]

app = FastAPI(
    title="Live AI Resume Improver API",
    version="1.0.0",
    description="Analyze resumes and generate targeted improvements with OpenAI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins + ["http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router, prefix="/api")


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
