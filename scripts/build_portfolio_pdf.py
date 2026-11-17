#!/usr/bin/env python3
"""Print portfolio-pdf/portfolio.html to portfolio-pdf/ediz-yilmaz-portfolio.pdf (kept off the site), one 1920x1080 page per section.

Run from anywhere: python3 scripts/build_portfolio_pdf.py
Needs: pip install playwright && playwright install chromium (fonts load from Google Fonts, so it needs the network).
"""
import re
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlparse

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "portfolio-pdf" / "portfolio.html"
OUT = ROOT / "portfolio-pdf" / "ediz-yilmaz-portfolio.pdf"
FONTS = ["Anton", "Schibsted Grotesk", "Inter Tight"]
PAGES = 6


def shrink_images(page, tmp: Path) -> None:
    """Chromium embeds webp/png art losslessly at full size (25 MB, over Gmail's limit).
    Swap each image for a temp copy at 2x its printed width: JPEG when opaque, PNG when it has transparency."""
    widest: dict[str, int] = {}
    for src, w in page.evaluate("[...document.images].map(i => [i.src, i.offsetWidth])"):
        widest[src] = max(widest.get(src, 0), w)
    swaps = {}
    for n, (src, w) in enumerate(widest.items()):
        path = Path(unquote(urlparse(src).path))
        if path.suffix == ".svg":
            continue
        im = Image.open(path)
        alpha = im.convert("RGBA").getextrema()[3][0] < 255
        width = min(im.width, 2 * w)
        im = im.convert("RGBA" if alpha else "RGB").resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        out = tmp / f"{n}.{'png' if alpha else 'jpg'}"
        if alpha:
            im.save(out, optimize=True)
        else:
            im.save(out, quality=88)
        swaps[src] = out.as_uri()
    page.evaluate("s => Promise.all([...document.images].filter(i => s[i.src]).map(i => { i.src = s[i.src]; return i.decode(); }))", swaps)


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(SRC.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => null))))")

        # A family that failed to load falls back silently (Anton becomes Impact), so fail loudly instead.
        loaded = set(page.evaluate("[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/[\"']/g, ''))"))
        missing_fonts = [f for f in FONTS if f not in loaded]
        broken_images = page.evaluate("[...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")
        sections = page.evaluate("document.querySelectorAll('section.page').length")
        if missing_fonts or broken_images or sections != PAGES:
            sys.exit(f"not printing: fonts missing {missing_fonts}, images broken {broken_images}, sections {sections}/{PAGES}")

        shrink_images(page, Path(tmp))
        page.pdf(path=str(OUT), width="1920px", height="1080px", print_background=True, prefer_css_page_size=True)
        browser.close()

    count = len(re.findall(rb"/Type\s*/Page\b", OUT.read_bytes()))
    if count != PAGES:
        sys.exit(f"{OUT} has {count} pages, expected {PAGES}")
    print(f"wrote {OUT.relative_to(ROOT)}: {count} pages, {OUT.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
