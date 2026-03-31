from typing import Any, Literal

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel, Field

from app.services.export_service import build_docx_bytes, build_pdf_bytes, sanitize_filename
from app.services.history_service import (
    ResumeVersionRecord,
    delete_resume_version,
    get_resume_version,
    list_resume_versions,
    save_resume_version,
)
from app.services.openai_service import (
    analyze_resume,
    improve_resume_line,
    match_resume_to_job,
)
from app.utils.file_parser import parse_uploaded_resume

router = APIRouter(tags=["resume"])


class SectionFeedback(BaseModel):
    section: str
    feedback: str
    priority: Literal["high", "medium", "low"]


class ImprovedBullet(BaseModel):
    original: str
    improved: str
    rationale: str


class WeakLine(BaseModel):
    line_text: str
    reason: str
    severity: Literal["high", "medium", "low"]


class AnalyzeRequest(BaseModel):
    resume_text: str = Field(..., min_length=30)
    job_role: str | None = None


class AnalyzeResponse(BaseModel):
    ats_score: int = Field(..., ge=0, le=100)
    issues: list[str]
    section_feedback: list[SectionFeedback]
    improved_bullet_points: list[ImprovedBullet]
    keywords: list[str]
    weak_lines: list[WeakLine]
    summary: str


class ImproveRequest(BaseModel):
    selected_line: str = Field(..., min_length=3)
    job_role: str | None = None
    resume_context: str = Field(..., min_length=30)


class ImproveResponse(BaseModel):
    original: str
    improved: str
    rationale: str


class UploadResumeResponse(BaseModel):
    filename: str
    file_type: Literal["pdf", "docx"]
    extracted_text: str


class JobMatchRequest(BaseModel):
    resume_text: str = Field(..., min_length=30)
    job_description: str = Field(..., min_length=30)
    job_role: str | None = None


class JobMatchResponse(BaseModel):
    match_score: int = Field(..., ge=0, le=100)
    matched_keywords: list[str]
    missing_keywords: list[str]
    keyword_recommendations: list[str]
    alignment_summary: str
    recommended_edits: list[str]


class ExportRequest(BaseModel):
    resume_text: str = Field(..., min_length=30)
    title: str = Field(default="AI Improved Resume", min_length=3, max_length=120)
    filename: str | None = None


class SaveVersionRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=120)
    resume_text: str = Field(..., min_length=30)
    job_role: str | None = None
    job_description: str | None = None
    analysis_snapshot: dict[str, Any] | None = None


class VersionSummaryResponse(BaseModel):
    id: int
    title: str
    job_role: str | None
    created_at: str
    updated_at: str


class VersionDetailResponse(VersionSummaryResponse):
    job_description: str | None
    resume_text: str
    analysis_snapshot: dict[str, Any] | None


def _to_version_summary(version: ResumeVersionRecord) -> VersionSummaryResponse:
    return VersionSummaryResponse(
        id=version.id,
        title=version.title,
        job_role=version.job_role,
        created_at=version.created_at,
        updated_at=version.updated_at,
    )


def _to_version_detail(version: ResumeVersionRecord) -> VersionDetailResponse:
    return VersionDetailResponse(
        id=version.id,
        title=version.title,
        job_role=version.job_role,
        job_description=version.job_description,
        resume_text=version.resume_text,
        analysis_snapshot=version.analysis_snapshot,
        created_at=version.created_at,
        updated_at=version.updated_at,
    )


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    try:
        return await analyze_resume(request.resume_text, request.job_role)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to analyze resume.") from exc


@router.post("/improve", response_model=ImproveResponse)
async def improve(request: ImproveRequest) -> ImproveResponse:
    try:
        return await improve_resume_line(
            request.selected_line,
            request.resume_context,
            request.job_role,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to improve the selected line.") from exc


@router.post("/match-job", response_model=JobMatchResponse)
async def match_job(request: JobMatchRequest) -> JobMatchResponse:
    try:
        return await match_resume_to_job(request.resume_text, request.job_description, request.job_role)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to match resume to job description.") from exc


@router.post("/upload-resume", response_model=UploadResumeResponse)
async def upload_resume(file: UploadFile = File(...)) -> UploadResumeResponse:
    try:
        extracted_text, extension = await parse_uploaded_resume(file)
        return UploadResumeResponse(
            filename=file.filename or f"resume{extension}",
            file_type=extension.lstrip("."),
            extracted_text=extracted_text,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to extract text from the uploaded resume.") from exc


@router.post("/analyze-upload", response_model=AnalyzeResponse)
async def analyze_upload(
    file: UploadFile = File(...),
    job_role: str | None = Form(default=None),
) -> AnalyzeResponse:
    try:
        extracted_text, _ = await parse_uploaded_resume(file)
        return await analyze_resume(extracted_text, job_role)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to analyze the uploaded resume.") from exc


@router.post("/export/pdf")
async def export_pdf(request: ExportRequest) -> StreamingResponse:
    try:
        filename = sanitize_filename(request.filename or request.title)
        pdf_bytes = build_pdf_bytes(request.resume_text, request.title)
        return StreamingResponse(
            iter([pdf_bytes]),
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename}.pdf"'},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to export PDF.") from exc


@router.post("/export/docx")
async def export_docx(request: ExportRequest) -> StreamingResponse:
    try:
        filename = sanitize_filename(request.filename or request.title)
        docx_bytes = build_docx_bytes(request.resume_text, request.title)
        return StreamingResponse(
            iter([docx_bytes]),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": f'attachment; filename="{filename}.docx"'},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to export DOCX.") from exc


@router.post("/versions", response_model=VersionDetailResponse)
async def create_version(request: SaveVersionRequest) -> VersionDetailResponse:
    try:
        version = save_resume_version(
            title=request.title,
            job_role=request.job_role,
            job_description=request.job_description,
            resume_text=request.resume_text,
            analysis_snapshot=request.analysis_snapshot,
        )
        return _to_version_detail(version)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to save resume version.") from exc


@router.get("/versions", response_model=list[VersionSummaryResponse])
async def get_versions() -> list[VersionSummaryResponse]:
    try:
        return [_to_version_summary(version) for version in list_resume_versions()]
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to load resume versions.") from exc


@router.get("/versions/{version_id}", response_model=VersionDetailResponse)
async def get_version(version_id: int) -> VersionDetailResponse:
    try:
        return _to_version_detail(get_resume_version(version_id))
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to load the requested version.") from exc


@router.delete("/versions/{version_id}", status_code=204)
async def delete_version(version_id: int) -> Response:
    try:
        delete_resume_version(version_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=500, detail="Failed to delete resume version.") from exc
    return Response(status_code=204)
