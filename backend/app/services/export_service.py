import io
from pathlib import Path

from docx import Document
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas


def sanitize_filename(filename: str) -> str:
    safe = "".join(char if char.isalnum() or char in {"-", "_"} else "-" for char in filename.strip().lower())
    return safe.strip("-") or "resume"


def build_docx_bytes(resume_text: str, title: str) -> bytes:
    document = Document()
    document.add_heading(title, level=0)
    for block in resume_text.split("\n"):
        document.add_paragraph(block)

    buffer = io.BytesIO()
    document.save(buffer)
    return buffer.getvalue()


def build_pdf_bytes(resume_text: str, title: str) -> bytes:
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=LETTER)
    width, height = LETTER
    margin = 0.75 * inch
    y = height - margin

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(margin, y, title)
    y -= 0.45 * inch

    pdf.setFont("Helvetica", 11)
    max_width = width - 2 * margin

    for paragraph in resume_text.split("\n"):
        lines = _wrap_text(paragraph or " ", max_width)
        for line in lines:
            if y < margin:
                pdf.showPage()
                pdf.setFont("Helvetica", 11)
                y = height - margin
            pdf.drawString(margin, y, line)
            y -= 0.22 * inch
        y -= 0.04 * inch

    pdf.save()
    buffer.seek(0)
    return buffer.getvalue()


def _wrap_text(text: str, max_width: float) -> list[str]:
    words = text.split()
    if not words:
        return [""]

    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        candidate = f"{current} {word}"
        if stringWidth(candidate, "Helvetica", 11) <= max_width:
            current = candidate
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines
