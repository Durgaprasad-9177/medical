"""
Utilities / Helpers
Common helper functions for data formatting and analysis.
"""

import re
import os
import tempfile
from typing import Optional


def save_temp_file(file_bytes: bytes, suffix: str = ".pdf") -> str:
    """Save bytes to a temporary file and return the path."""
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(file_bytes)
        return tmp.name


def cleanup_temp_file(path: str):
    """Delete a temporary file safely."""
    try:
        if path and os.path.exists(path):
            os.unlink(path)
    except Exception:
        pass


def format_lab_values_for_chart(lab_values: list) -> dict:
    """
    Transform raw lab values into chart-ready format for Recharts.
    Returns structured data for bar, pie, and gauge charts.
    """
    if not lab_values:
        return {"bar": [], "pie": [], "gauge": []}

    # Bar chart: all values with reference bounds
    bar_data = []
    for v in lab_values:
        if v.get("value") is not None:
            item = {
                "name": v["name"][:20],  # Truncate long names
                "value": round(float(v["value"]), 2),
                "unit": v.get("unit", ""),
                "isAbnormal": v.get("is_abnormal", False),
                "referenceRange": v.get("reference_range", ""),
                "status": v.get("status", "normal"),
            }
            # Parse reference range for chart bounds
            ref = v.get("reference_range", "")
            range_match = re.search(r"(\d+\.?\d*)\s*[-–]\s*(\d+\.?\d*)", ref)
            if range_match:
                item["refLow"] = float(range_match.group(1))
                item["refHigh"] = float(range_match.group(2))
            bar_data.append(item)

    # Pie chart: normal vs abnormal distribution
    abnormal_count = sum(1 for v in lab_values if v.get("is_abnormal"))
    normal_count = len(lab_values) - abnormal_count
    pie_data = [
        {"name": "Normal", "value": normal_count, "color": "#22c55e"},
        {"name": "Abnormal", "value": abnormal_count, "color": "#ef4444"},
    ]

    # Gauge data: health score (0-100)
    health_score = max(0, 100 - (abnormal_count / max(len(lab_values), 1)) * 100)

    return {
        "bar": bar_data[:15],  # Limit to 15 for chart readability
        "pie": pie_data,
        "gauge": round(health_score, 1),
        "total": len(lab_values),
        "abnormal_count": abnormal_count,
        "normal_count": normal_count,
    }


def calculate_health_score(lab_values: list) -> int:
    """Simple health score based on ratio of normal to total values."""
    if not lab_values:
        return 75  # Default if no values parsed
    abnormal = sum(1 for v in lab_values if v.get("is_abnormal"))
    ratio = abnormal / len(lab_values)
    return max(10, int(100 - ratio * 100))


def truncate_text(text: str, max_chars: int = 5000) -> str:
    """Truncate text to avoid token limits."""
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + "\n...[truncated]"


def clean_text(text: str) -> str:
    """Remove excessive whitespace and non-printable characters from extracted text."""
    # Remove non-printable chars except newlines and tabs
    text = re.sub(r"[^\x20-\x7E\n\t]", " ", text)
    # Collapse multiple spaces
    text = re.sub(r" {3,}", "  ", text)
    # Collapse more than 2 consecutive newlines
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()
