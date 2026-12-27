#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Soundboard static site validator (Python standard library only).

Checks:
  1. Indexable page coverage: home, categories index, the six
     category pages, the Discord guide, legal, contact, and every
     sound landing page;
  2. Every indexable page has a unique title and meta description;
     sound pages carry a canonical pointing at
     https://soundboard.guru/sounds/<slug>/, other canonicals use
     absolute site URLs;
  3. Sound landing pages match data/sounds.json one to one: audio
     player, MP3 download, copyable share link, and the source /
     license / attribution record;
  4. Category pages (and the Discord guide) list exactly their own
     category's sounds, no cross-category leakage;
  5. Every data/sounds.json entry has a source, license and
     attribution record in
     docs/shipsite/changes/soundboard-attribution.md;
  6. robots.txt allows crawling and declares the sitemap;
     sitemap.xml covers exactly the indexable pages with absolute
     soundboard.guru URLs and no duplicates;
  7. No absolute marketing claims or unverified traffic numbers;
  8. Pages need no third-party CDN, package manager or server
     rendering for search, playback and download (the site's own
     analytics scripts are allowlisted).

Usage: python3 scripts/validate-site.py
Exit code: 0 pass, 1 fail.
"""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://soundboard.guru"
ATTRIBUTION_DOC = "docs/shipsite/changes/soundboard-attribution.md"

CATEGORIES = ("meme", "funny", "discord", "gaming", "classroom", "horror")
# Page -> category it must cover exactly. The Discord guide lists the
# discord category; each category page lists its own category.
CATEGORY_PAGES = {("categories/%s/index.html" % c): c for c in CATEGORIES}
CATEGORY_PAGES["discord-soundboard/index.html"] = "discord"

errors = []


def error(message):
    errors.append(message)


def read_text(rel):
    path = ROOT / rel
    if not path.is_file():
        error("missing file: %s" % rel)
        return None
    return path.read_text(encoding="utf-8")


TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S | re.I)
DESC_RE = re.compile(r'<meta\s+name="description"\s+content="([^"]*)"', re.I)
CANON_RE = re.compile(r'<link\s+rel="canonical"\s+href="([^"]*)"', re.I)
HREF_RE = re.compile(r'href="([^"]+)"')
SOUND_LINK_RE = re.compile(r'href="(/sounds/([^/]+)/)"')

BANNED_ABSOLUTE = [
    r"\bno\.?\s?1\b", r"\bnumber\s?one\b", r"\btop\s?1\b", r"#1",
    r"\bbest\b", r"\bleading\b", r"\bcheapest\b",
]
BANNED_COMPARE = [r"\bbetter\s?than\b", r"\bcompares?\b"]
TRAFFIC_RE = re.compile(
    r"\d[\d,.]*\s*(?:monthly|daily)?\s*(?:searches|visits|downloads|users|plays)\b"
    r"|(?:search volume|monthly traffic|pageviews?)\s*[:：]?\s*\d",
    re.I,
)
ASSET_TAG_RE = re.compile(r"<(script|audio|img|source|link)\b[^>]*>", re.I)
SRC_HREF_RE = re.compile(r'\b(?:src|href)="(https?://[^"]+)"', re.I)
# The site's own analytics endpoints are not a CDN dependency.
ANALYTICS_ALLOWLIST = ("https://plausible.shipsolo.io/", "https://www.clarity.ms/",
                       "https://www.googletagmanager.com/")
CDN_HINTS = ("cdn", "unpkg", "jsdelivr", "cdnjs", "googleapis", "npmjs",
             "node_modules", "require(", "import ", "__NEXT_DATA__", "_next/")


def page_url(rel):
    if rel == "index.html":
        return BASE_URL + "/"
    return BASE_URL + "/" + rel[: -len("index.html")]


def url_to_page(url):
    if url in ("/", BASE_URL + "/"):
        return "index.html"
    rel = url[len(BASE_URL):] if url.startswith(BASE_URL) else url
    rel = rel.strip("/")
    if not rel:
        return "index.html"
    return rel + "/index.html"


def collect_pages():
    pages = {}
    fixed = ["index.html", "categories/index.html",
             "discord-soundboard/index.html",
             "how-to-add-soundboard-to-discord/index.html",
             "soundboard-unblocked/index.html", "soundboard-sounds/index.html",
             "soundboard-buttons/index.html", "fart-soundboard/index.html",
             "funny-soundboard/index.html", "meme-soundboard/index.html",
             "dog-barking-soundboard/index.html",
             "legal/index.html", "contact/index.html", "about/index.html"]
    for rel in fixed + list(CATEGORY_PAGES):
        text = read_text(rel)
        if text is not None:
            pages[rel] = text
    for base in ("categories", "sounds"):
        directory = ROOT / base
        if not directory.is_dir():
            error("missing directory: %s/" % base)
            continue
        for path in sorted(directory.glob("*/index.html")):
            rel = path.relative_to(ROOT).as_posix()
            pages[rel] = path.read_text(encoding="utf-8")
    return pages


def check_unique_meta(pages):
    seen_titles = {}
    seen_descs = {}
    for rel, text in pages.items():
        m = TITLE_RE.search(text)
        if not m:
            error("%s missing <title>" % rel)
        else:
            title = m.group(1).strip()
            if not title:
                error("%s has an empty title" % rel)
            elif title in seen_titles:
                error("duplicate title: %s (%s and %s)" % (title, seen_titles[title], rel))
            else:
                seen_titles[title] = rel
        d = DESC_RE.search(text)
        if not d:
            error("%s missing meta description" % rel)
        else:
            desc = d.group(1).strip()
            if not desc:
                error("%s has an empty meta description" % rel)
            elif desc in seen_descs:
                error("duplicate meta description: %s (%s and %s)" % (desc, seen_descs[desc], rel))
            else:
                seen_descs[desc] = rel


def check_canonical(pages):
    for rel, text in pages.items():
        m = CANON_RE.search(text)
        canon = m.group(1).strip() if m else None
        if rel.startswith("sounds/"):
            slug = rel.split("/")[1]
            expected = "%s/sounds/%s/" % (BASE_URL, slug)
            if canon != expected:
                error("%s canonical should be %s, got %r" % (rel, expected, canon))
        elif canon is not None and not canon.startswith(BASE_URL):
            error("%s canonical must use an absolute %s URL, got %r" % (rel, BASE_URL, canon))


def check_sound_pages(pages, by_slug):
    for rel, text in pages.items():
        if not rel.startswith("sounds/"):
            continue
        slug = rel.split("/")[1]
        sound = by_slug.get(slug)
        if sound is None:
            error("%s is not in data/sounds.json (extra landing page)" % rel)
            continue
        name = sound.get("name") or slug
        if name not in text:
            error("%s missing sound name %s" % (rel, name))
        if not re.search(r'<audio\b[^>]*\bsrc="([^"]+\.mp3)"', text, re.I):
            error("%s missing <audio> player" % rel)
        dl = re.search(r'<a\b[^>]*\bdownload\b[^>]*\bhref="([^"]+\.mp3)"', text, re.I) or \
            re.search(r'<a\b[^>]*\bhref="([^"]+\.mp3)"[^>]*\bdownload\b', text, re.I)
        if not dl:
            error("%s missing MP3 download link" % rel)
        if "data-copy-link" not in text:
            error("%s missing copyable share link button" % rel)
        for term in ("Source", "License", "Attribution required", "Attribution"):
            if term not in text:
                error("%s missing attribution field %r" % (rel, term))
        if sound.get("license") and sound["license"] not in text:
            error("%s does not show license %s" % (rel, sound["license"]))
        if sound.get("attribution_text") and sound["attribution_text"] not in text:
            error("%s does not show the attribution text" % rel)


def check_directories(pages, sounds, by_slug):
    for rel, category in CATEGORY_PAGES.items():
        text = pages.get(rel)
        if text is None:
            continue
        category_sounds = [s for s in sounds if category in s.get("scenes", [])]
        if not category_sounds:
            error("%s category %s has no sounds" % (rel, category))
            continue
        for s in category_sounds:
            if ("/sounds/%s/" % s["slug"]) not in text:
                error("%s missing its category sound %s" % (rel, s["slug"]))
        for m in SOUND_LINK_RE.finditer(text):
            slug = m.group(2)
            entry = by_slug.get(slug)
            if entry is None:
                error("%s links to unknown sound %s" % (rel, slug))
            elif category not in entry.get("scenes", []):
                error("%s lists cross-category sound %s" % (rel, slug))
    for rel in pages:
        if (rel.startswith("categories/") and rel != "categories/index.html"
                and rel not in CATEGORY_PAGES):
            error("category page not mapped to a category: %s" % rel)


def check_index(pages):
    text = pages.get("index.html")
    if text is None:
        return
    if 'id="search-form"' not in text:
        error("home page missing search box (#search-form)")
    targets = ["/categories/", "/discord-soundboard/"] + \
        ["/categories/%s/" % c for c in CATEGORIES]
    for target in targets:
        if target not in text:
            error("home page missing category entry %s" % target)
    for hint in ("assets/catalog.js", "scripts/soundboard.js"):
        if hint not in text:
            error("home page does not load local script %s" % hint)
    for href in HREF_RE.findall(text):
        if not href.startswith("/") or href.startswith("//"):
            continue
        href = href.split("#")[0]
        if not href or "." in href.rstrip("/").rsplit("/", 1)[-1]:
            continue  # fragment-only or a static file such as /styles.css
        target = url_to_page(href)
        if target not in pages:
            error("home page link %s points at missing page %s" % (href, target))


def check_attribution_doc(by_slug):
    text = read_text(ATTRIBUTION_DOC)
    if text is None:
        return
    for slug, sound in by_slug.items():
        if slug not in text:
            error("attribution record %s missing slug %s" % (ATTRIBUTION_DOC, slug))
        if sound.get("license") and sound["license"] not in text:
            error("attribution record %s missing license %s for %s"
                  % (ATTRIBUTION_DOC, sound["license"], slug))
        if sound.get("attribution_text") and sound["attribution_text"] not in text:
            error("attribution record %s missing attribution text for %s"
                  % (ATTRIBUTION_DOC, slug))


def check_robots():
    text = read_text("robots.txt")
    if text is None:
        return
    if not re.search(r"^\s*user-agent\s*:\s*\*\s*$", text, re.M | re.I):
        error("robots.txt does not allow all user agents")
    if re.search(r"^\s*disallow\s*:\s*/\s*$", text, re.M | re.I):
        error("robots.txt disallows the whole site")
    m = re.search(r"^\s*sitemap\s*:\s*(\S+)\s*$", text, re.M | re.I)
    if not m:
        error("robots.txt does not declare a sitemap")
    elif m.group(1) != BASE_URL + "/sitemap.xml":
        error("robots.txt declares the wrong sitemap URL: %s" % m.group(1))


def check_sitemap(expected_urls):
    text = read_text("sitemap.xml")
    if text is None:
        return
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        error("sitemap.xml is not valid XML: %s" % exc)
        return
    locs = [el.text.strip() for el in root.iter() if el.tag == "loc" or el.tag.endswith("}loc")]
    if not locs:
        error("sitemap.xml has no <loc> URLs")
        return
    if len(locs) != len(set(locs)):
        error("sitemap.xml has duplicate URLs")
    for u in locs:
        if not u.startswith(BASE_URL + "/"):
            error("sitemap.xml URL must be an absolute %s URL: %s" % (BASE_URL, u))
    for u in sorted(expected_urls - set(locs)):
        error("sitemap.xml missing page %s" % u)
    for u in sorted(set(locs) - expected_urls):
        error("sitemap.xml contains unknown page %s" % u)


def check_copy_and_assets(pages):
    for rel, text in pages.items():
        for pattern in BANNED_ABSOLUTE:
            m = re.search(pattern, text, re.I)
            if m:
                error("%s contains absolute marketing claim %r" % (rel, m.group(0)))
        for pattern in BANNED_COMPARE:
            m = re.search(pattern, text, re.I)
            if m:
                error("%s contains competitor-comparison wording %r" % (rel, m.group(0)))
        m = TRAFFIC_RE.search(text)
        if m:
            error("%s cites an unverified traffic number %r" % (rel, m.group(0)))
        for m in ASSET_TAG_RE.finditer(text):
            tag = m.group(0)
            if re.search(r'rel="canonical"', tag, re.I):
                continue
            am = SRC_HREF_RE.search(tag)
            if am and not am.group(1).startswith(ANALYTICS_ALLOWLIST):
                error("%s references external resource %s (no third-party CDN)"
                      % (rel, am.group(1)))
        for hint in CDN_HINTS:
            if hint in text:
                error("%s contains %r (no package manager or server rendering)"
                      % (rel, hint))


def load_catalog():
    text = read_text("data/sounds.json")
    sounds = []
    by_slug = {}
    if text is None:
        return sounds, by_slug
    try:
        data = json.loads(text)
        sounds = data.get("sounds", [])
    except ValueError as exc:
        error("data/sounds.json is not valid JSON: %s" % exc)
    for s in sounds:
        slug = s.get("slug")
        if not slug:
            error("data/sounds.json has an entry without a slug")
            continue
        if slug in by_slug:
            error("data/sounds.json duplicate slug: %s" % slug)
            continue
        by_slug[slug] = s
        for key in ("source_url", "license", "attribution_text",
                    "attribution_required", "scenes"):
            value = s.get(key)
            if value is None or (isinstance(value, str) and not value.strip()):
                error("data/sounds.json entry %s missing %s" % (slug, key))
    return sounds, by_slug


def main():
    sounds, by_slug = load_catalog()
    pages = collect_pages()

    for slug in by_slug:
        if ("sounds/%s/index.html" % slug) not in pages:
            error("catalog sound %s missing landing page sounds/%s/index.html"
                  % (slug, slug))
    for rel in pages:
        if rel.startswith("sounds/") and rel.split("/")[1] not in by_slug:
            error("%s is not in data/sounds.json (catalog/page mismatch)" % rel)

    expected_urls = {page_url(rel) for rel in pages}

    check_unique_meta(pages)
    check_canonical(pages)
    check_sound_pages(pages, by_slug)
    check_directories(pages, sounds, by_slug)
    check_index(pages)
    check_attribution_doc(by_slug)
    check_robots()
    check_sitemap(expected_urls)
    check_copy_and_assets(pages)

    print("Soundboard static validation: %d indexable pages" % len(pages))
    if errors:
        print("Validation failed, %d problems:" % len(errors))
        for item in errors:
            print("  - " + item)
        return 1
    print("All checks passed: page coverage, unique title/description, "
          "canonicals, catalog match, playback and download links, "
          "license attribution, robots/sitemap coverage, copy rules.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
