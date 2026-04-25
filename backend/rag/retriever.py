"""
Retriever Module
Manages FAISS vector store creation and similarity search.
"""

import logging
from langchain_community.vectorstores import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from .embeddings import get_embeddings

logger = logging.getLogger(__name__)


class MedicalRetriever:
    """FAISS-backed retriever for medical report chunks."""

    def __init__(self):
        self.vectorstore = None
        self.embeddings = get_embeddings()

        # Chunk config: 800 chars with 150 overlap keeps lab values intact
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=150,
            separators=["\n\n", "\n", ".", ";", ",", " "],
        )

    def build_index(self, text: str, tables: list) -> int:
        """
        Build FAISS index from extracted text and tables.
        Returns number of chunks indexed.
        """
        documents = []

        # --- Text chunks ---
        if text.strip():
            text_chunks = self.splitter.split_text(text)
            for i, chunk in enumerate(text_chunks):
                documents.append(Document(
                    page_content=chunk,
                    metadata={"source": "text", "chunk": i}
                ))

        # --- Table chunks: serialize each table row as text ---
        for t_idx, table in enumerate(tables):
            headers = table.get("headers", [])
            for row in table.get("rows", []):
                row_text = " | ".join(f"{k}: {v}" for k, v in row.items() if v)
                if row_text.strip():
                    documents.append(Document(
                        page_content=row_text,
                        metadata={"source": "table", "table_index": t_idx}
                    ))

        if not documents:
            logger.warning("No documents to index.")
            return 0

        logger.info(f"Building FAISS index with {len(documents)} chunks...")
        self.vectorstore = Chroma.from_documents(documents, self.embeddings)
        logger.info("FAISS index built successfully.")
        return len(documents)

    def retrieve(self, query: str, k: int = 5) -> list[Document]:
        """Return top-k relevant chunks for a query."""
        if not self.vectorstore:
            return []
        return self.vectorstore.similarity_search(query, k=k)

    def get_retriever(self, k: int = 5):
        """Return LangChain-compatible retriever interface."""
        if not self.vectorstore:
            return None
        return self.vectorstore.as_retriever(search_kwargs={"k": k})

    def has_index(self) -> bool:
        return self.vectorstore is not None
