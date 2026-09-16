import re
from pathlib import Path
from html import unescape

def text_from_html(raw: str) -> str:
    raw = re.sub(r"<script[^>]*>.*?</script>", " ", raw, flags=re.I | re.S)
    raw = re.sub(r"<style[^>]*>.*?</style>", " ", raw, flags=re.I | re.S)
    raw = re.sub(r"<[^>]+>", " ", raw)
    raw = unescape(raw)
    raw = re.sub(r"\s+", " ", raw).strip()
    return raw

root = Path(__file__).parent / "_site_fetch"
for p in sorted(root.glob("*.html")):
    t = text_from_html(p.read_text(encoding="utf-8", errors="replace"))
    print("===", p.name, "len", len(t))
    print(t[:3500])
    print()
