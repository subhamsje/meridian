"""
Unit and Integration Tests for Playwright Headless Browser Scraper & Fallback
(tests/test_playwright_ingestion.py)
"""

import os
import sys
import pytest
import asyncio

# Ensure apps/api is in Python path for test execution
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps", "api"))

from headless_browser_scraper import PlaywrightWebScraper, SNAPSHOTS_DIR
from web_research_engine import WebResearchEngine


def test_clean_semantic_passage_extraction():
    """
    Verifies that PlaywrightWebScraper cleans boilerplate HTML,
    strips scripts/nav/footer/cookie banners, and extracts high-signal paragraphs.
    """
    raw_html = """
    <!DOCTYPE html>
    <html>
      <head>
        <title>NVIDIA Investor Relations | FY2026 Q3 Earnings Presentation</title>
        <script>console.log("analytics tracking");</script>
        <style>body { font-family: sans-serif; }</style>
      </head>
      <body>
        <nav><a href="/home">Home</a><a href="/ir">Investor Relations</a></nav>
        <header><h1>Corporate Header</h1></header>
        <div id="cookie-banner"><p>Cookie Notice: We use tracking cookies to monitor user behavior.</p></div>
        
        <article>
          <p>NVIDIA Corporation today reported record revenue for the third quarter ended October 26, 2025, of $35.1 billion, up 94% from a year ago and up 17% from the previous quarter.</p>
          <p>GAAP diluted earnings per share for the quarter was $0.78, up 111% from a year ago and up 16% from the previous quarter. Non-GAAP diluted earnings per share was $0.81, up 103% from a year ago.</p>
          <p>Data Center revenue was a record $30.8 billion, up 112% from a year ago and up 17% from the previous quarter, driven by demand for Hopper and Blackwell architectures.</p>
        </article>
        
        <footer><p>Copyright 2026 NVIDIA Corporation. All rights reserved. Privacy Policy.</p></footer>
      </body>
    </html>
    """

    passages = PlaywrightWebScraper._extract_semantic_passages(raw_html)
    assert len(passages) >= 2
    # Verify no cookie notice or footer boilerplate leaked into passages
    for p in passages:
        assert "Cookie Notice" not in p
        assert "All rights reserved" not in p
        assert len(p) >= 65


def test_http_fallback_and_provenance_snapshot_generation(monkeypatch):
    """
    Verifies that when force_fallback=True or Playwright binary is absent,
    the scraper gracefully extracts text via HTTP/urllib and produces a valid PNG snapshot artifact.
    """
    mock_html = """
    <!DOCTYPE html>
    <html>
      <head><title>Mocked Investor Relations Portal</title></head>
      <body>
        <article>
          <p>This is a certified corporate disclosure document published by the investor relations team.</p>
          <p>Operating cash flows for the annualized period reached $14.2 billion with consistent gross margins above 70 percent.</p>
        </article>
      </body>
    </html>
    """

    class MockResponse:
        status = 200
        def read(self):
            return mock_html.encode("utf-8")
        def __enter__(self):
            return self
        def __exit__(self, exc_type, exc_val, exc_tb):
            pass

    import urllib.request
    monkeypatch.setattr(urllib.request, "urlopen", lambda req, timeout=5.0: MockResponse())

    url = "https://ir.mocked-company.internal/press-release"
    fallback_title = "Mocked Company Investor Relations"

    # Run asynchronous fetch_page with force_fallback=True
    res = asyncio.run(PlaywrightWebScraper.fetch_page(url, fallback_title=fallback_title, force_fallback=True))
    assert res is not None
    assert res["rendering_engine"] == "http_fallback"
    assert res["http_status"] == 200
    assert len(res["content_checksum"]) == 64
    assert len(res["passages"]) > 0

    # Verify screenshot path was created and is a valid file
    screenshot_path = res.get("screenshot_path")
    assert screenshot_path is not None
    assert os.path.exists(screenshot_path)
    assert screenshot_path.endswith(".png")

    # Verify file header starts with PNG magic bytes: \x89PNG\r\n\x1a\n
    with open(screenshot_path, "rb") as f:
        header = f.read(8)
        assert header == b"\x89PNG\r\n\x1a\n"


def test_web_research_engine_dynamic_routing(monkeypatch):
    """
    Verifies that WebResearchEngine._fetch_page_content transparently invokes
    the scraper, attaches SHA-256 fingerprints, and provides visual screenshot provenance paths.
    """
    mock_html = """
    <!DOCTYPE html>
    <html>
      <head><title>Example Domain Benchmark Title</title></head>
      <body>
        <article>
          <p>Example domain for documentation and institutional benchmark testing across network architectures.</p>
          <p>The network layer demonstrated high throughput and zero data loss under simulated stress tests.</p>
        </article>
      </body>
    </html>
    """

    class MockResponse:
        status = 200
        def read(self):
            return mock_html.encode("utf-8")
        def __enter__(self):
            return self
        def __exit__(self, exc_type, exc_val, exc_tb):
            pass

    import urllib.request
    import web_research_engine
    monkeypatch.setattr(web_research_engine, "is_safe_external_url", lambda url: True)
    monkeypatch.setattr(urllib.request, "urlopen", lambda req, timeout=5.0: MockResponse())

    url = "https://example.com/reports"
    content = WebResearchEngine._fetch_page_content(url, fallback_title="Example Domain Benchmark")
    assert content is not None
    assert "content_checksum" in content
    assert "passages" in content
    assert len(content["passages"]) > 0
    assert "screenshot_url" in content
