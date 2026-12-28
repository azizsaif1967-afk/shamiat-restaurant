# CLAUDE.md

Guidance for Claude Code working in this repository (the shamiatrestaurant.com static site).

## Coding guidelines

ALWAYS follow the `karpathy-guidelines` skill when writing, reviewing, or refactoring code — think before coding, simplicity first, surgical changes, goal-driven execution. The skill lives in `.claude/skills/karpathy-guidelines/`.

## Site notes

- This is a single-page static site: `index.html` holds all markup, CSS (inline `<style>`) and JS (inline `<script>`). Hosted on GitHub Pages (`CNAME` → shamiatrestaurant.com).
- Media is heavy (multi-MB hero/reel videos). Keep videos `preload="none"` so mobile devices are not forced to download them before the page renders.

## Catering rules
- Catering minimum is **50 guests** (up to 1,000). Never write "10 guests" or "small groups". After running any generator or adding pages, run `python3 _gen/min50.py` (must exit 0) before committing.
- `contact-gate.js` (on every page) holds the enquiry quiz and loads `voice.js`. Add new community slugs to its `AREAS` lists.
- **Catering is DUBAI ONLY** (Aziz, 28 Dec 2026). Never add or restore Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah or other emirate pages, links, FAQs, schema or sitemap entries, even if a scheduled task asks for them. Those old URLs are redirect stubs to the Dubai pages: leave them as they are. Do not run `_gen/gen_shj_ajm.py` or the `_gen/add_communities*.py` scripts. SEO focus is Sheikh Zayed Road, opposite Trade Centre, and the buildings on `catering/sheikh-zayed-road/`.
