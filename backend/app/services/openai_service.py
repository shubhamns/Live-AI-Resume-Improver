import json
import os
from functools import lru_cache

from dotenv import load_dotenv
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

load_dotenv()


class SectionFeedbackModel(BaseModel):
    section: str
    feedback: str
    priority: str


class ImprovedBulletModel(BaseModel):
    original: str
    improved: str
    rationale: str


class WeakLineModel(BaseModel):
    line_text: str
    reason: str
    severity: str


class AnalyzeResultModel(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    issues: list[str]
    section_feedback: list[SectionFeedbackModel]
    improved_bullet_points: list[ImprovedBulletModel]
    keywords: list[str]
    weak_lines: list[WeakLineModel]
    summary: str


class ImproveResultModel(BaseModel):
    original: str
    improved: str
    rationale: str


class JobMatchResultModel(BaseModel):
    match_score: int = Field(..., ge=0, le=100)
    matched_keywords: list[str]
    missing_keywords: list[str]
    keyword_recommendations: list[str]
    alignment_summary: str
    recommended_edits: list[str]


@lru_cache
def get_openai_client() -> AsyncOpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("Missing OPENAI_API_KEY in backend/.env.")
    return AsyncOpenAI(api_key=api_key)


def get_model_name() -> str:
    return os.getenv("OPENAI_MODEL", "gpt-4o-mini")


async def analyze_resume(resume_text: str, job_role: str | None) -> AnalyzeResultModel:
    if not resume_text.strip():
        raise ValueError("Resume text is required.")

    client = get_openai_client()
    role_context = job_role.strip() if job_role else "General professional role"

    prompt = f"""
You are an expert ATS resume reviewer and hiring coach.
Analyze the resume against the target role and return only valid JSON.

Target role: {role_context}

Resume:
{resume_text}

Return JSON with this exact shape:
{{
  "ats_score": 0,
  "issues": ["..."],
  "section_feedback": [
    {{
      "section": "Summary",
      "feedback": "...",
      "priority": "high"
    }}
  ],
  "improved_bullet_points": [
    {{
      "original": "...",
      "improved": "...",
      "rationale": "..."
    }}
  ],
  "keywords": ["..."],
  "weak_lines": [
    {{
      "line_text": "...",
      "reason": "...",
      "severity": "high"
    }}
  ],
  "summary": "..."
}}

Rules:
- ats_score must be an integer between 0 and 100.
- issues should be concise and actionable.
- section_feedback should cover the most important resume sections that are present or missing.
- improved_bullet_points should focus on measurable, stronger wording.
- keywords should be relevant for ATS scanning and the target role.
- weak_lines must reference exact lines or sentences copied from the resume when possible.
- summary should be short, direct, and encouraging.
"""

    response = await client.chat.completions.create(
        model=get_model_name(),
        response_format={"type": "json_object"},
        temperature=0.4,
        messages=[
            {
                "role": "system",
                "content": "You produce strict JSON for resume analysis.",
            },
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if not content:
        raise ValueError("OpenAI returned an empty response.")

    return AnalyzeResultModel.model_validate(json.loads(content))


async def match_resume_to_job(
    resume_text: str,
    job_description: str,
    job_role: str | None,
) -> JobMatchResultModel:
    if not resume_text.strip():
        raise ValueError("Resume text is required.")
    if not job_description.strip():
        raise ValueError("Job description is required.")

    client = get_openai_client()
    role_context = job_role.strip() if job_role else "General professional role"

    prompt = f"""
You are an expert ATS resume strategist.
Compare the resume against the job description and return only valid JSON.

Target role: {role_context}

Resume:
{resume_text}

Job description:
{job_description}

Return JSON with this exact shape:
{{
  "match_score": 0,
  "matched_keywords": ["..."],
  "missing_keywords": ["..."],
  "keyword_recommendations": ["..."],
  "alignment_summary": "...",
  "recommended_edits": ["..."]
}}

Rules:
- match_score must be an integer between 0 and 100.
- matched_keywords should contain the strongest overlaps.
- missing_keywords should contain ATS-relevant missing or weak keywords.
- keyword_recommendations should say where or how to incorporate missing keywords.
- alignment_summary should be concise and actionable.
- recommended_edits should prioritize the highest-impact resume changes.
"""

    response = await client.chat.completions.create(
        model=get_model_name(),
        response_format={"type": "json_object"},
        temperature=0.3,
        messages=[
            {"role": "system", "content": "You produce strict JSON for job matching."},
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if not content:
        raise ValueError("OpenAI returned an empty response.")

    return JobMatchResultModel.model_validate(json.loads(content))


async def improve_resume_line(
    selected_line: str,
    resume_context: str,
    job_role: str | None,
) -> ImproveResultModel:
    if not selected_line.strip():
        raise ValueError("A selected line is required.")

    client = get_openai_client()
    role_context = job_role.strip() if job_role else "General professional role"

    prompt = f"""
You are an expert resume writer.
Rewrite the selected line so it sounds stronger, clearer, and more results-oriented.
Return only valid JSON.

Target role: {role_context}

Resume context:
{resume_context}

Selected line:
{selected_line}

Return JSON with this exact shape:
{{
  "original": "{selected_line}",
  "improved": "...",
  "rationale": "..."
}}

Rules:
- Keep the improved line truthful and ATS friendly.
- Prefer action verbs and measurable outcomes when the context supports them.
- rationale should be one concise sentence.
"""

    response = await client.chat.completions.create(
        model=get_model_name(),
        response_format={"type": "json_object"},
        temperature=0.5,
        messages=[
            {
                "role": "system",
                "content": "You produce strict JSON for resume line improvement.",
            },
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if not content:
        raise ValueError("OpenAI returned an empty response.")

    return ImproveResultModel.model_validate(json.loads(content))
