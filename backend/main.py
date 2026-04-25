"""
Medical Report Analyzer - FastAPI Backend
Main entry point for all API endpoints.
"""

# ✅ LOAD ENV FIRST (CRITICAL FIX)
from dotenv import load_dotenv
load_dotenv()

import logging
import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from pdf.extractor import PDFExtractor
from rag.pipeline import RAGPipeline
from utils.helpers import (
    save_temp_file,
    cleanup_temp_file,
    format_lab_values_for_chart,
    clean_text,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ─── App State ────────────────────────────────────────────────────────────────

class AppState:
    """Holds shared state across requests."""
    rag_pipeline: Optional[RAGPipeline] = None
    pdf_extractor: PDFExtractor = PDFExtractor()
    report_data: Optional[dict] = None
    report_filename: Optional[str] = None
    is_processing: bool = False


app_state = AppState()


# ─── Lifespan ─────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize RAG pipeline on startup."""
    logger.info("Starting Medical Report Analyzer backend...")
    app_state.rag_pipeline = RAGPipeline()
    logger.info("RAG Pipeline initialized.")
    yield
    logger.info("Shutting down...")


# ─── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="Medical Report Analyzer API",
    description="AI-powered medical report analysis with RAG",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request / Response Models ────────────────────────────────────────────────

class AskRequest(BaseModel):
    question: str
    use_rag: bool = True


class AskResponse(BaseModel):
    answer: str
    mode: str  # "rag" or "general"
    has_report: bool


class AnalysisResponse(BaseModel):
    lab_values: list
    chart_data: dict
    ai_summary: dict
    filename: str
    page_count: int
    total_values: int
    abnormal_count: int


class StatusResponse(BaseModel):
    has_report: bool
    filename: Optional[str]
    is_processing: bool


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "Medical Report Analyzer API is running"}


@app.get("/status", response_model=StatusResponse, tags=["Health"])
async def get_status():
    """Check if a report is loaded and ready for querying."""
    return StatusResponse(
        has_report=app_state.rag_pipeline is not None and app_state.rag_pipeline.has_report(),
        filename=app_state.report_filename,
        is_processing=app_state.is_processing,
    )


@app.post("/upload", tags=["PDF"])
async def upload_report(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    """
    Upload and process a medical report PDF.
    Steps: save → extract text+tables → build RAG index → generate AI summary.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    if app_state.is_processing:
        raise HTTPException(status_code=429, detail="A report is already being processed. Please wait.")

    app_state.is_processing = True
    tmp_path = None

    try:
        logger.info(f"Processing upload: {file.filename}")

        contents = await file.read()
        if len(contents) > 50 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB.")

        tmp_path = save_temp_file(contents, suffix=".pdf")

        logger.info("Extracting PDF content...")
        extraction = app_state.pdf_extractor.extract_all(tmp_path)
        raw_text = clean_text(extraction.get("raw_text", ""))
        tables = extraction.get("tables", [])
        lab_values = extraction.get("lab_values", [])
        page_count = extraction.get("page_count", 1)

        if not raw_text and not tables:
            raise HTTPException(status_code=422, detail="Could not extract content from this PDF.")

        logger.info("Building FAISS vector index...")
        chunk_count = app_state.rag_pipeline.build_index(raw_text, tables)

        app_state.rag_pipeline.clear_history()

        logger.info("Generating AI summary...")
        ai_summary = app_state.rag_pipeline.generate_summary(raw_text, lab_values)

        chart_data = format_lab_values_for_chart(lab_values)

        app_state.report_data = {
            "raw_text": raw_text,
            "tables": tables,
            "lab_values": lab_values,
            "chart_data": chart_data,
            "ai_summary": ai_summary,
            "page_count": page_count,
            "filename": file.filename,
        }
        app_state.report_filename = file.filename

        return {
            "success": True,
            "filename": file.filename,
            "page_count": page_count,
            "chunk_count": chunk_count,
            "lab_values_found": len(lab_values),
            "tables_found": len(tables),
            "message": f"Successfully processed '{file.filename}'",
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload processing error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
    finally:
        app_state.is_processing = False
        if tmp_path:
            background_tasks.add_task(cleanup_temp_file, tmp_path)


@app.get("/analysis", response_model=AnalysisResponse, tags=["Analysis"])
async def get_analysis():
    if not app_state.report_data:
        raise HTTPException(status_code=404, detail="No report uploaded yet.")

    data = app_state.report_data
    chart_data = data.get("chart_data", {})

    return AnalysisResponse(
        lab_values=data.get("lab_values", []),
        chart_data=chart_data,
        ai_summary=data.get("ai_summary", {}),
        filename=data.get("filename", ""),
        page_count=data.get("page_count", 1),
        total_values=chart_data.get("total", 0),
        abnormal_count=chart_data.get("abnormal_count", 0),
    )


@app.post("/ask", response_model=AskResponse, tags=["Chat"])
async def ask_question(request: AskRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    has_report = app_state.rag_pipeline.has_report()
    use_rag = request.use_rag and has_report

    answer = app_state.rag_pipeline.ask(
        question=request.question,
        use_rag=use_rag,
    )

    return AskResponse(
        answer=answer,
        mode="rag" if use_rag else "general",
        has_report=has_report,
    )


@app.delete("/reset", tags=["Admin"])
async def reset_report():
    app_state.report_data = None
    app_state.report_filename = None
    if app_state.rag_pipeline:
        app_state.rag_pipeline.clear_history()
        app_state.rag_pipeline.retriever.vectorstore = None
    return {"success": True}


# ─── Run ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)