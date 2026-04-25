"""
PDF Extractor Module
Handles text extraction, table detection, and OCR fallback for medical reports.
"""

import fitz  # PyMuPDF
import pdfplumber
import pytesseract
from PIL import Image
import io
import re
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class PDFExtractor:
    """Main PDF extraction class supporting text, tables, and OCR."""

    def extract_all(self, pdf_path: str) -> dict:
        """
        Master extraction method — returns structured data from PDF.
        Returns:
            dict with keys: raw_text, tables, lab_values, page_count, metadata
        """
        result = {
            "raw_text": "",
            "tables": [],
            "lab_values": [],
            "page_count": 0,
            "metadata": {},
            "extraction_method": "text",
        }

        try:
            # Step 1: Extract text with PyMuPDF (fast)
            text, page_count, metadata = self._extract_text_pymupdf(pdf_path)
            result["page_count"] = page_count
            result["metadata"] = metadata

            # Step 2: If text is too short, attempt OCR
            if len(text.strip()) < 100:
                logger.info("Text too short, attempting OCR...")
                text = self._extract_text_ocr(pdf_path)
                result["extraction_method"] = "ocr"
            else:
                result["extraction_method"] = "text"

            result["raw_text"] = text

            # Step 3: Extract tables with pdfplumber
            tables = self._extract_tables(pdf_path)
            result["tables"] = tables

            # Step 4: Parse lab values from text + tables
            lab_values = self._parse_lab_values(text, tables)
            result["lab_values"] = lab_values

        except Exception as e:
            logger.error(f"Extraction error: {e}")
            result["error"] = str(e)

        return result

    def _extract_text_pymupdf(self, pdf_path: str) -> tuple[str, int, dict]:
        """Extract plain text using PyMuPDF."""
        doc = fitz.open(pdf_path)
        full_text = []

        for page in doc:
            text = page.get_text("text")
            full_text.append(text)

        metadata = {
            "title": doc.metadata.get("title", ""),
            "author": doc.metadata.get("author", ""),
            "subject": doc.metadata.get("subject", ""),
        }

        return "\n\n".join(full_text), len(doc), metadata

    def _extract_text_ocr(self, pdf_path: str) -> str:
        """OCR fallback using Tesseract for scanned PDFs."""
        doc = fitz.open(pdf_path)
        ocr_texts = []

        for page_num, page in enumerate(doc):
            # Render page as image at 300 DPI for quality OCR
            mat = fitz.Matrix(300 / 72, 300 / 72)
            pix = page.get_pixmap(matrix=mat)
            img_data = pix.tobytes("png")
            img = Image.open(io.BytesIO(img_data))

            try:
                text = pytesseract.image_to_string(img, config="--psm 6")
                ocr_texts.append(text)
            except Exception as e:
                logger.warning(f"OCR failed on page {page_num}: {e}")

        return "\n\n".join(ocr_texts)

    def _extract_tables(self, pdf_path: str) -> list[dict]:
        """Extract structured tables using pdfplumber."""
        tables = []

        try:
            with pdfplumber.open(pdf_path) as pdf:
                for page_num, page in enumerate(pdf.pages):
                    page_tables = page.extract_tables()
                    for table in page_tables:
                        if not table or len(table) < 2:
                            continue

                        # Normalize table: first row = headers
                        headers = [str(h).strip() if h else f"Col{i}" for i, h in enumerate(table[0])]
                        rows = []
                        for row in table[1:]:
                            if any(cell and str(cell).strip() for cell in row):
                                row_dict = {headers[i]: (str(cell).strip() if cell else "") for i, cell in enumerate(row) if i < len(headers)}
                                rows.append(row_dict)

                        if rows:
                            tables.append({
                                "page": page_num + 1,
                                "headers": headers,
                                "rows": rows,
                            })
        except Exception as e:
            logger.warning(f"Table extraction warning: {e}")

        return tables

    def _parse_lab_values(self, text: str, tables: list) -> list[dict]:
        """
        Parse lab values (name, value, unit, reference range) from text and tables.
        Returns list of dicts for chart rendering and abnormality detection.
        """
        lab_values = []

        # --- Parse from tables first (most structured) ---
        for table in tables:
            rows = table.get("rows", [])
            for row in rows:
                parsed = self._parse_row_as_lab_value(row)
                if parsed:
                    lab_values.append(parsed)

        # --- Parse from text using regex patterns ---
        text_values = self._parse_text_lab_values(text)
        
        # Merge: prefer table-parsed values, add text-only ones
        existing_names = {v["name"].lower() for v in lab_values}
        for tv in text_values:
            if tv["name"].lower() not in existing_names:
                lab_values.append(tv)

        return lab_values

    def _parse_row_as_lab_value(self, row: dict) -> Optional[dict]:
        """Try to extract a lab value from a table row."""
        keys = [k.lower() for k in row.keys()]
        values = list(row.values())

        # Identify columns by common header patterns
        name = ""
        value_str = ""
        unit = ""
        ref_range = ""
        status = "normal"

        for key, val in row.items():
            k = key.lower()
            if any(x in k for x in ["test", "parameter", "analyte", "name", "investigation"]):
                name = str(val).strip()
            elif any(x in k for x in ["result", "value", "observed", "your value"]):
                value_str = str(val).strip()
            elif any(x in k for x in ["unit", "uom"]):
                unit = str(val).strip()
            elif any(x in k for x in ["reference", "normal", "range", "ref"]):
                ref_range = str(val).strip()
            elif any(x in k for x in ["flag", "status", "remark", "interpretation"]):
                status = str(val).strip().lower()

        if not name or not value_str:
            return None

        # Try to parse numeric value
        numeric_value = self._extract_numeric(value_str)
        if numeric_value is None:
            return None

        # Determine abnormal status
        is_abnormal = self._check_abnormal(numeric_value, ref_range, status)

        return {
            "name": name,
            "value": numeric_value,
            "value_str": value_str,
            "unit": unit,
            "reference_range": ref_range,
            "is_abnormal": is_abnormal,
            "status": status if status else ("abnormal" if is_abnormal else "normal"),
        }

    def _parse_text_lab_values(self, text: str) -> list[dict]:
        """Extract lab values from raw text using regex."""
        results = []

        # Pattern: "Test Name: VALUE unit (ref: X-Y)" variations
        patterns = [
            # "Hemoglobin: 10.5 g/dL (12.0-16.0)"
            r"([A-Za-z][A-Za-z\s\(\)\/\-]+?)[\s:]+(\d+\.?\d*)\s*([a-zA-Z\/\%µ]+)?\s*[\(\[]?(\d+\.?\d*\s*[-–]\s*\d+\.?\d*)[\)\]]?",
            # "WBC 8.5 K/uL 4.5-11.0"
            r"^([A-Za-z][A-Za-z\s]+)\s+(\d+\.?\d+)\s+([a-zA-Z\/µ%]+)\s+(\d+\.?\d*[-–]\d+\.?\d*)",
        ]

        for pattern in patterns:
            for match in re.finditer(pattern, text, re.MULTILINE):
                try:
                    name = match.group(1).strip()
                    value = float(match.group(2))
                    unit = match.group(3) or ""
                    ref_range = match.group(4) if match.lastindex >= 4 else ""

                    if len(name) < 2 or len(name) > 60:
                        continue

                    is_abnormal = self._check_abnormal(value, ref_range, "")
                    results.append({
                        "name": name,
                        "value": value,
                        "value_str": str(value),
                        "unit": unit.strip(),
                        "reference_range": ref_range.strip() if ref_range else "",
                        "is_abnormal": is_abnormal,
                        "status": "abnormal" if is_abnormal else "normal",
                    })
                except Exception:
                    continue

        return results

    def _extract_numeric(self, value_str: str) -> Optional[float]:
        """Extract the first numeric value from a string."""
        match = re.search(r"\d+\.?\d*", value_str.replace(",", "."))
        if match:
            try:
                return float(match.group())
            except ValueError:
                return None
        return None

    def _check_abnormal(self, value: float, ref_range: str, status: str) -> bool:
        """Determine if a value is abnormal based on reference range or status flags."""
        # Check status flags first
        abnormal_flags = ["high", "low", "h", "l", "abnormal", "critical", "positive", "reactive", "++", "+++"]
        if any(flag in status.lower() for flag in abnormal_flags):
            return True

        # Parse reference range like "12.0-16.0" or "< 5.0" or "> 100"
        if ref_range:
            range_match = re.search(r"(\d+\.?\d*)\s*[-–]\s*(\d+\.?\d*)", ref_range)
            if range_match:
                low = float(range_match.group(1))
                high = float(range_match.group(2))
                return value < low or value > high

            less_match = re.search(r"<\s*(\d+\.?\d*)", ref_range)
            if less_match:
                return value >= float(less_match.group(1))

            greater_match = re.search(r">\s*(\d+\.?\d*)", ref_range)
            if greater_match:
                return value <= float(greater_match.group(1))

        return False
