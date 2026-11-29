"""
MERIDIAN PDF Intelligence & Financial Table Parser (apps/api/pdf_intelligence_parser.py)

Extracts text, metadata, and structured financial tables from complex corporate filings
(e.g., 100+ page annual reports, investor day slide decks, prospectus offerings).

Key Capabilities:
1. Native PDF text extraction using pypdf / PyMuPDF (fitz) with page numbering and cryptographic checksums.
2. Structured financial table detection: extracts balance sheets, revenue allocations, and debt schedules
   into structured JSON rows/columns instead of collapsing into unstructured text.
3. Semantic chunking: chunks along section headers, tables, and disclosures rather than naive fixed-character splits.
4. Preserves column headers, row labels, footnotes, and page offsets.
"""

import os
import re
import io
import hashlib
import logging
from typing import Dict, Any, List, Optional, Tuple
from pypdf import PdfReader

try:
    import pymupdf as fitz
except ImportError:
    try:
        import fitz
    except ImportError:
        fitz = None

logger = logging.getLogger("meridian.pdf_parser")


class PDFIntelligenceParser:
    """
    Enterprise PDF parsing engine for corporate disclosures and investor presentations.
    """

    @classmethod
    def calculate_checksum(cls, file_bytes: bytes) -> str:
        return hashlib.sha256(file_bytes).hexdigest()

    @classmethod
    def extract_tables_from_text(cls, text_block: str) -> List[Dict[str, Any]]:
        """
        Heuristic table parser: detects tab-delimited, multiple-space-separated,
        or pipe-separated rows with financial numbers (currencies, percentages, integers).
        """
        lines = text_block.splitlines()
        tables = []
        current_table_rows = []
        header_candidate = None

        # Regex to detect row with numbers / financial figures
        financial_num_pattern = re.compile(r'(\$?\d{1,3}(?:,\d{3})*(?:\.\d+)?%?|\(\$?\d{1,3}(?:,\d{3})*(?:\.\d+)?\))')

        for i, line in enumerate(lines):
            line_str = line.strip()
            if not line_str:
                if len(current_table_rows) >= 2:
                    tables.append(cls._format_table_structure(header_candidate, current_table_rows))
                current_table_rows = []
                header_candidate = None
                continue

            # Check if line looks like tabular columns (split by 2+ spaces or tabs or pipes)
            parts = re.split(r'\s{2,}|\t|\|', line_str)
            parts = [p.strip() for p in parts if p.strip()]

            if len(parts) >= 2:
                has_numbers = any(financial_num_pattern.search(p) for p in parts[1:])
                if has_numbers:
                    if not header_candidate and i > 0:
                        prev_parts = re.split(r'\s{2,}|\t|\|', lines[i-1].strip())
                        if len(prev_parts) >= 2:
                            header_candidate = prev_parts
                    current_table_rows.append(parts)
                else:
                    if len(parts) >= 3 and not header_candidate:
                        header_candidate = parts
            else:
                if len(current_table_rows) >= 2:
                    tables.append(cls._format_table_structure(header_candidate, current_table_rows))
                current_table_rows = []
                header_candidate = None

        if len(current_table_rows) >= 2:
            tables.append(cls._format_table_structure(header_candidate, current_table_rows))

        return tables

    @classmethod
    def _format_table_structure(
        cls,
        header: Optional[List[str]],
        rows: List[List[str]]
    ) -> Dict[str, Any]:
        """
        Converts extracted tabular lines into a clean JSON structure with rows, columns, and records.
        """
        num_cols = max(len(r) for r in rows) if rows else 0
        if not header or len(header) < num_cols:
            col_names = [f"Col_{idx+1}" for idx in range(num_cols)]
            if header:
                for idx, h in enumerate(header):
                    if idx < len(col_names):
                        col_names[idx] = h
        else:
            col_names = header[:num_cols]

        records = []
        for r in rows:
            record = {}
            for idx, col in enumerate(col_names):
                val = r[idx] if idx < len(r) else ""
                record[col] = val
            records.append(record)

        return {
            "columns": col_names,
            "row_count": len(rows),
            "data": records,
            "raw_rows": rows
        }

    @classmethod
    def parse_pdf_bytes(
        cls,
        pdf_bytes: bytes,
        document_name: str = "document.pdf"
    ) -> Dict[str, Any]:
        """
        Parses PDF bytes into metadata, pages, tables, and semantic chunks.
        """
        doc_hash = cls.calculate_checksum(pdf_bytes)
        pages_content = []
        all_tables = []
        total_page_count = 0

        # Primary extraction using PyMuPDF if available, or pypdf
        if fitz is not None:
            try:
                doc = fitz.open(stream=pdf_bytes, filetype="pdf")
                total_page_count = len(doc)
                for page_idx in range(total_page_count):
                    page = doc[page_idx]
                    page_num = page_idx + 1
                    page_text = page.get_text("text") or ""
                    
                    # Detect tables on page
                    page_tables = cls.extract_tables_from_text(page_text)
                    for pt in page_tables:
                        pt["page"] = page_num

                    all_tables.extend(page_tables)
                    pages_content.append({
                        "page": page_num,
                        "text": page_text,
                        "tables": page_tables
                    })
                doc.close()
            except Exception as e:
                logger.warning(f"PyMuPDF parse failed ({e}), falling back to pypdf.")
                pages_content = []
                all_tables = []

        if not pages_content:
            reader = PdfReader(io.BytesIO(pdf_bytes))
            total_page_count = len(reader.pages)
            for page_idx, page in enumerate(reader.pages):
                page_num = page_idx + 1
                page_text = page.extract_text() or ""
                page_tables = cls.extract_tables_from_text(page_text)
                for pt in page_tables:
                    pt["page"] = page_num
                all_tables.extend(page_tables)
                pages_content.append({
                    "page": page_num,
                    "text": page_text,
                    "tables": page_tables
                })

        # Generate semantic chunks
        chunks = cls.create_semantic_chunks(pages_content, doc_hash, document_name)

        return {
            "document_name": document_name,
            "checksum_sha256": doc_hash,
            "total_pages": total_page_count,
            "pages": pages_content,
            "tables": all_tables,
            "chunks": chunks,
            "total_chunks": len(chunks)
        }

    @classmethod
    def create_semantic_chunks(
        cls,
        pages: List[Dict[str, Any]],
        doc_hash: str,
        document_name: str
    ) -> List[Dict[str, Any]]:
        """
        Splits document along semantic section boundaries, table structures, and paragraphs.
        Attaches page number, section tag, and cryptographic hash to each chunk.
        """
        chunks = []
        chunk_counter = 0

        for page in pages:
            page_num = page["page"]
            text = page["text"]
            
            # Identify potential section headings (e.g., "ITEM 1.", "NOTE 4.", all-caps headers)
            paragraphs = text.split("\n\n")
            current_section = f"Page {page_num}"

            for p in paragraphs:
                p_clean = p.strip()
                if not p_clean:
                    continue

                # Check if paragraph is a section header
                if re.match(r'^(ITEM\s+\d+[A-Z]?|NOTE\s+\d+|SECTION\s+\d+|[A-Z\s]{4,35})$', p_clean, re.IGNORECASE):
                    current_section = p_clean[:60]

                chunk_counter += 1
                chunk_id = f"{doc_hash[:8]}_p{page_num}_c{chunk_counter}"
                chunk_hash = hashlib.sha256(p_clean.encode("utf-8")).hexdigest()

                chunks.append({
                    "chunk_id": chunk_id,
                    "document_name": document_name,
                    "page": page_num,
                    "section": current_section,
                    "content": p_clean,
                    "content_hash": chunk_hash,
                    "is_table": any(col in p_clean for col in ["|", "$", "%"]) and len(p_clean.splitlines()) >= 2
                })

        return chunks

    @classmethod
    def parse_pdf_file(cls, file_path: str) -> Dict[str, Any]:
        """
        Reads local PDF file and delegates to parse_pdf_bytes.
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"PDF file not found at {file_path}")
        with open(file_path, "rb") as f:
            data = f.read()
        return cls.parse_pdf_bytes(data, document_name=os.path.basename(file_path))
