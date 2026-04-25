"""
Embeddings Module
Loads HuggingFace sentence-transformers for local embedding generation.
Uses 'all-MiniLM-L6-v2' — fast, small, high quality for medical text.
"""

import logging
from functools import lru_cache
from langchain_huggingface import HuggingFaceEmbeddings

logger = logging.getLogger(__name__)

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"


@lru_cache(maxsize=1)
def get_embeddings() -> HuggingFaceEmbeddings:
    """
    Singleton embeddings instance (cached after first load).
    Downloads model on first call (~90MB), then uses local cache.
    """
    logger.info(f"Loading embedding model: {EMBEDDING_MODEL}")
    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )
    logger.info("Embedding model loaded successfully.")
    return embeddings
