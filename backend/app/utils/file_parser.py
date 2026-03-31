import io
import re
from pathlib import Path

import pdfplumber
from docx import Document
from fastapi import UploadFile

SUPPORTED_EXTENSIONS = {".pdf", ".docx"}


def clean_extracted_text(text: str) -> str:
    normalized_lines: list[str] = []

    for raw_line in text.splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip()
        if line:
            normalized_lines.append(line)
        elif normalized_lines and normalized_lines[-1] != "":
            normalized_lines.append("")

    cleaned = "\n".join(normalized_lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
    return cleaned


def extract_text_from_pdf(file_bytes: bytes) -> str:
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        pages = [page.extract_text() or "" for page in pdf.pages]
    return clean_extracted_text("\n\n".join(pages))


def extract_text_from_docx(file_bytes: bytes) -> str:
    document = Document(io.BytesIO(file_bytes))
    paragraphs = [paragraph.text for paragraph in document.paragraphs]

    table_cells: list[str] = []
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    table_cells.append(cell.text)

    return clean_extracted_text("\n".join(paragraphs + table_cells))


def get_file_extension(filename: str | None) -> str:
    return Path(filename or "").suffix.lower()


async def parse_uploaded_resume(file: UploadFile) -> tuple[str, str]:
    extension = get_file_extension(file.filename)
    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError("Unsupported file type. Please upload a PDF or DOCX resume.")

    file_bytes = await file.read()
    if not file_bytes:
        raise ValueError("The uploaded file is empty.")

    try:
        if extension == ".pdf":
            extracted_text = extract_text_from_pdf(file_bytes)
        else:
            extracted_text = extract_text_from_docx(file_bytes)
    except Exception as exc:
        raise ValueError("We couldn't read that file. Please try another PDF or DOCX resume.") from exc

    if len(extracted_text.strip()) < 30:
        raise ValueError("The uploaded resume appears empty or unreadable after extraction.")

    return extracted_text, extension

