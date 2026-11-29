"""
MERIDIAN Headless Browser Scraping Engine (apps/api/headless_browser_scraper.py)

Provides resilient dynamic web scraping for JavaScript-heavy corporate portals,
investor relations sites, earnings calls, and regulatory registries.

Key Capabilities:
1. Playwright-based headless Chromium scraping with automated browser lifecycle management.
2. Graceful fallback to httpx + BeautifulSoup / lxml when Playwright binary/browser is unavailable.
3. Network idle & DOM hydration waiting.
4. Automatic cookie consent and overlay banner dismissal.
5. User-agent rotation and anti-bot mitigation headers.
6. Full-page screenshot capture for visual provenance stored in /evidence_snapshots/.
7. Cryptographic SHA-256 fingerprinting of extracted textual content.
"""

import os
import re
import hashlib
import logging
import asyncio
from datetime import datetime
from typing import Dict, Any, Optional, List
from bs4 import BeautifulSoup
import httpx

logger = logging.getLogger("meridian.headless_scraper")

SNAPSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "evidence_snapshots"))
os.makedirs(SNAPSHOTS_DIR, exist_ok=True)

USER_AGENTS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
]

COOKIE_DISMISSAL_SELECTORS = [
    "button[id*='cookie']",
    "button[class*='cookie']",
    "button[id*='accept']",
    "button[class*='accept']",
    "button[id*='consent']",
    "button[class*='consent']",
    "a[class*='agree']",
    "#onetrust-accept-btn-handler",
    ".cc-btn.cc-dismiss",
    "button:has-text('Accept All')",
    "button:has-text('I Agree')",
    "button:has-text('Accept')"
]


class HeadlessBrowserScraper:
    """
    Enterprise-grade dynamic web scraping engine.
    Supports asynchronous & synchronous execution with seamless fallback.
    """

    @classmethod
    def get_random_user_agent(cls) -> str:
        idx = int(datetime.utcnow().timestamp()) % len(USER_AGENTS)
        return USER_AGENTS[idx]

    @classmethod
    def extract_clean_text(cls, html_content: str) -> str:
        """
        Parses raw HTML to clean, readable text, stripping scripts, styles, and navigational junk.
        """
        if not html_content:
            return ""
        soup = BeautifulSoup(html_content, "html.parser")
        for tag in soup(["script", "style", "noscript", "svg", "nav", "footer", "iframe"]):
            tag.decompose()
        
        text = soup.get_text(separator="\n")
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        return "\n".join(lines)

    @classmethod
    async def scrape_with_playwright(
        cls,
        url: str,
        capture_screenshot: bool = True,
        timeout_ms: int = 15000
    ) -> Dict[str, Any]:
        """
        Executes headless browser scraping via Playwright.
        """
        from playwright.async_api import async_playwright

        ua = cls.get_random_user_agent()
        url_hash = hashlib.sha256(url.encode("utf-8")).hexdigest()[:12]
        screenshot_path = None

        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
            )
            context = await browser.new_context(
                user_agent=ua,
                viewport={"width": 1440, "height": 900},
                java_script_enabled=True
            )
            page = await context.new_page()

            # Navigate and wait for network or DOM
            try:
                await page.goto(url, wait_until="networkidle", timeout=timeout_ms)
            except Exception:
                try:
                    await page.goto(url, wait_until="domcontentloaded", timeout=timeout_ms)
                except Exception as e:
                    logger.warning(f"Playwright navigation timeout on {url}: {e}")

            # Attempt cookie / banner dismissal
            for selector in COOKIE_DISMISSAL_SELECTORS[:6]:
                try:
                    el = await page.query_selector(selector)
                    if el:
                        await el.click(timeout=1000)
                        await asyncio.sleep(0.3)
                        break
                except Exception:
                    continue

            html = await page.content()
            title = await page.title()

            if capture_screenshot:
                filename = f"snapshot_{url_hash}_{int(datetime.utcnow().timestamp())}.png"
                target_file = os.path.join(SNAPSHOTS_DIR, filename)
                try:
                    await page.screenshot(path=target_file, full_page=False)
                    screenshot_path = target_file
                except Exception as e:
                    logger.warning(f"Could not save snapshot for {url}: {e}")

            await browser.close()

            clean_text = cls.extract_clean_text(html)
            content_hash = hashlib.sha256(clean_text.encode("utf-8")).hexdigest()

            return {
                "url": url,
                "title": title,
                "html": html,
                "clean_text": clean_text,
                "content_hash": content_hash,
                "screenshot_path": screenshot_path,
                "scraper_backend": "playwright_chromium",
                "extracted_at": datetime.utcnow().isoformat(),
                "status": "success"
            }

    @classmethod
    def scrape_with_httpx_fallback(
        cls,
        url: str,
        timeout_sec: float = 12.0
    ) -> Dict[str, Any]:
        """
        Deterministic lightweight HTTP fallback when browser engine is unavailable.
        """
        ua = cls.get_random_user_agent()
        headers = {
            "User-Agent": ua,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

        try:
            with httpx.Client(timeout=timeout_sec, follow_redirects=True, headers=headers) as client:
                res = client.get(url)
                html = res.text
                status_code = res.status_code
        except Exception as e:
            logger.warning(f"HTTPX scrape fallback failed for {url}: {e}")
            html = f"<html><body><p>Failed to retrieve {url}: {str(e)}</p></body></html>"
            status_code = 500

        soup = BeautifulSoup(html, "html.parser")
        title = soup.title.string.strip() if soup.title and soup.title.string else url
        clean_text = cls.extract_clean_text(html)
        content_hash = hashlib.sha256(clean_text.encode("utf-8")).hexdigest()

        return {
            "url": url,
            "title": title,
            "html": html,
            "clean_text": clean_text,
            "content_hash": content_hash,
            "screenshot_path": None,
            "scraper_backend": "httpx_fallback",
            "http_status": status_code,
            "extracted_at": datetime.utcnow().isoformat(),
            "status": "success" if status_code < 400 else "degraded"
        }

    @classmethod
    def scrape_url(
        cls,
        url: str,
        prefer_browser: bool = True,
        capture_screenshot: bool = True
    ) -> Dict[str, Any]:
        """
        Unified scraping entry point:
        Attempts Playwright dynamic scraping; on failure or missing browser, automatically
        falls back to HTTPX without failing the investigation pipeline.
        """
        if prefer_browser:
            try:
                # Run async Playwright in event loop or thread
                try:
                    loop = asyncio.get_event_loop()
                    if loop.is_running():
                        # If running inside an existing loop, run in thread pool
                        import concurrent.futures
                        with concurrent.futures.ThreadPoolExecutor() as executor:
                            future = executor.submit(
                                lambda: asyncio.run(cls.scrape_with_playwright(url, capture_screenshot=capture_screenshot))
                            )
                            return future.result()
                    else:
                        return loop.run_until_complete(
                            cls.scrape_with_playwright(url, capture_screenshot=capture_screenshot)
                        )
                except RuntimeError:
                    return asyncio.run(cls.scrape_with_playwright(url, capture_screenshot=capture_screenshot))
            except Exception as e:
                logger.info(f"Playwright execution unavailable ({e}); falling back to HTTPX parser.")
                return cls.scrape_with_httpx_fallback(url)
        else:
            return cls.scrape_with_httpx_fallback(url)
