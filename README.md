# 🏥 MedAssist AI — Medical Report Analyzer

AI-powered medical report analysis using RAG (Retrieval-Augmented Generation).  
Upload any medical PDF → Extract lab values → Get AI explanations → Chat with your report.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS + Recharts |
| Backend | Python FastAPI |
| AI/LLM | Groq API (LLaMA 3.1 70B) |
| Embeddings | HuggingFace sentence-transformers |
| Vector DB | FAISS |
| PDF | PyMuPDF + pdfplumber + Tesseract OCR |

---

## 📁 Project Structure

```
medical-analyzer/
├── backend/
│   ├── main.py              # FastAPI app + all endpoints
│   ├── pdf/
│   │   └── extractor.py     # PDF text + table + OCR extraction
│   ├── rag/
│   │   ├── pipeline.py      # Full RAG pipeline + Groq LLM
│   │   ├── retriever.py     # FAISS vector store
│   │   └── embeddings.py    # HuggingFace embeddings
│   ├── utils/
│   │   └── helpers.py       # Chart formatting + utilities
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── App.jsx           # Root + routing
    │   ├── api/client.js     # Axios API client
    │   ├── hooks/useReport.js # Shared state hook
    │   ├── components/
    │   │   └── Sidebar.jsx
    │   ├── pages/
    │   │   ├── UploadPage.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── ChatPage.jsx
    │   └── charts/
    │       └── Charts.jsx    # Bar, Pie, Gauge, Line charts
    ├── package.json
    └── vite.config.js
```

---

## ⚡ Quick Setup

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **Tesseract OCR** (for scanned PDFs)

#### Install Tesseract:
```bash
# Ubuntu / Debian
sudo apt-get install tesseract-ocr

# macOS
brew install tesseract

# Windows
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

---

### 1️⃣ Backend Setup

```bash
cd medical-analyzer/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Linux/Mac
# venv\Scripts\activate       # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# Start the backend server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Backend will be running at: **http://localhost:8000**  
API docs at: **http://localhost:8000/docs**

---

### 2️⃣ Frontend Setup

```bash
cd medical-analyzer/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will be running at: **http://localhost:5173**

---

## 🔑 Environment Variables

Create `backend/.env`:

```env
GROQ_API_KEY=gsk_your_groq_api_key_here
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Get your free Groq API key at: **https://console.groq.com**

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `GET` | `/status` | Report loaded status |
| `POST` | `/upload` | Upload PDF report |
| `GET` | `/analysis` | Get full analysis data |
| `POST` | `/ask` | Ask a question (RAG or general) |
| `DELETE` | `/reset` | Clear report + chat history |

### POST /ask — Request Body
```json
{
  "question": "What are my abnormal test results?",
  "use_rag": true
}
```

---

## 🏗️ Architecture

```
User Browser (React)
        │
        ▼
   FastAPI Backend (/upload, /ask, /analysis)
        │
        ├── PDFExtractor (PyMuPDF + pdfplumber + Tesseract)
        │       └── Extracts: text, tables, lab values
        │
        └── RAGPipeline
                ├── MedicalRetriever (FAISS + HuggingFace embeddings)
                │       └── Top-K similarity search
                └── Groq LLM (LLaMA 3.1 70B)
                        └── Contextual answer generation
```

---

## 🌟 Features

- 📄 **PDF Upload** — Drag & drop with file validation
- 🔬 **Lab Value Extraction** — Auto-detects test names, values, units, reference ranges
- 📊 **Visual Dashboard** — Bar, Pie, Gauge, and Line charts
- 🤖 **AI Summary** — Groq LLM generates plain-English explanations
- 💬 **RAG Chat** — Ask questions answered from your specific report
- 🌍 **General Mode** — Falls back to LLM general medical knowledge
- ⚠️ **Abnormality Detection** — Highlights values outside reference ranges
- 🌙 **Dark/Light Mode** — Toggleable theme

---

## 🩺 Supported Report Types

- Blood test / CBC (Complete Blood Count)
- Liver function tests (LFT)
- Kidney function tests (KFT / RFT)
- Lipid profile
- Thyroid function tests (TFT)
- Diabetes panel (HbA1c, fasting glucose)
- Electrolytes panel
- Urinalysis reports
- Any lab report with values and reference ranges

---

## ⚠️ Disclaimer

This application is for **informational and educational purposes only**.  
It is **not a substitute for professional medical advice, diagnosis, or treatment**.  
Always consult a qualified healthcare provider for medical decisions.

---

## 📦 Production Build

```bash
# Frontend production build
cd frontend && npm run build

# Serve with nginx or any static server
# Point API to production FastAPI server
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `tesseract not found` | Install Tesseract OCR (see prerequisites) |
| `FAISS import error` | Use `pip install faiss-cpu` (not `faiss-gpu` unless you have CUDA) |
| `Groq API error` | Check your `GROQ_API_KEY` in `.env` |
| CORS errors | Ensure frontend URL is in `CORS_ORIGINS` |
| Embedding model slow | First run downloads ~90MB; subsequent runs use cache |

---

*Built with ❤️ using FastAPI + React + LangChain + Groq*
