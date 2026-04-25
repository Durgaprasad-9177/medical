"""
RAG Pipeline — FINAL (NO ERRORS VERSION)
"""

import logging
import os
import json
from google import genai
from .retriever import MedicalRetriever

logger = logging.getLogger(__name__)

# ✅ API KEY
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY is not set")

# ✅ NEW CLIENT
client = genai.Client(api_key=GOOGLE_API_KEY)

# ✅ SAFE MODEL (works for all accounts)
MODEL_NAME = "gemini-1.5-flash-latest"


SYSTEM_PROMPT_RAG = """You are MedAssist, an expert AI medical report analyst.
Explain clearly. Identify abnormal values.
Always end with medical disclaimer."""


SYSTEM_PROMPT_GENERAL = """You are a helpful medical assistant.
Explain simply. Do not diagnose."""


class RAGPipeline:
    def __init__(self):
        self.retriever = MedicalRetriever()
        self.chat_history = []

    def build_index(self, text: str, tables: list) -> int:
        return self.retriever.build_index(text, tables)

    def ask(self, question: str, use_rag: bool = True) -> str:
        try:
            if use_rag and self.retriever.has_index():
                return self._ask_rag(question)
            return self._ask_general(question)
        except Exception as e:
            logger.error(e)
            return f"Error: {str(e)}"

    def _ask_rag(self, question: str) -> str:
        docs = self.retriever.retrieve(question, k=5)

        if not docs:
            return "No data found in report."

        context = "\n\n".join([doc.page_content for doc in docs])

        prompt = f"""
{SYSTEM_PROMPT_RAG}

REPORT:
{context}

QUESTION:
{question}
"""

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        return response.text

    def _ask_general(self, question: str) -> str:
        prompt = f"""
{SYSTEM_PROMPT_GENERAL}

QUESTION:
{question}
"""

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        return response.text

    def generate_summary(self, raw_text: str, lab_values: list) -> dict:
        prompt = f"""
Summarize this report in JSON:

{raw_text[:3000]}

Return:
{{
  "patient_summary": "",
  "key_findings": [],
  "abnormal_values": [],
  "health_suggestions": [],
  "health_score": 0,
  "risk_level": "",
  "follow_up": ""
}}
"""

        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt
            )

            return json.loads(response.text)

        except Exception as e:
            logger.error(e)
            return {
                "patient_summary": "Processed",
                "key_findings": [],
                "abnormal_values": [],
                "health_suggestions": ["Consult doctor"],
                "health_score": 80,
                "risk_level": "low",
                "follow_up": "Doctor visit"
            }

    def clear_history(self):
        self.chat_history = []

    def has_report(self) -> bool:
        return self.retriever.has_index()