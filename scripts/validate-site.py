#!/usr/bin/env python3
"""Validate the static Soundboard site using only the Python standard library."""

import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://soundboard.guru"
CATALOG_PATH = ROOT / "data" / "sounds.json"
ATTRIBUTION_PATH = ROOT / "docs" / "shipsite" / "changes" / "soundboard-attribution.md"

CATEGORY_PATHS = {
    "discord": "categories/discord/index.html",
    "tiktok": "categories/tiktok/index.html",
    "streaming": "categories/streaming/index.html",
    "editing": "categories/editing/index.html",
    "classic-meme": "categories/classic-memes/index.html",
}
SCENE_PATHS = {
    "discord": "discord/index.html",
    "tiktok": "tiktok/index.html",
    "streaming": "streaming/index.html",
    "editing": "editing/index.html",
}
REQUIRED_PAGES = {
    "index.html",
    "legal/index.html",
    "contact/index.html",
    *CATEGORY_PATHS.values(),
    *SCENE_PATHS.values(),
}

FORBIDDEN_MARKETING = (
    "竞品对比",
    "竞品比较",
    "对比",
    "相比",
    "最优",
    "最佳",
    "领先",
    "唯一",
    "低价",
    "最低价",
    "最便宜",
    "全网最低",
    "compared to",
    "comparison with",
    " versus ",
    " vs. ",
    "best ",
    "leading ",
    "unique ",
    "lowest price",
    "cheapest",
    "myinstants",
    "freesound",
    "pixabay",
    "voicemod",
    "mixkit",
    "zapsplat",
    "soundsnap",
    "epidemic sound",
    "artlist",
    "sonniss",
)
FORBIDDEN_METRICS = (
    "搜索量",
    "月搜索",
    "搜索次数",
    "访问量",
    "月访问",
    "下载量",
    "竞品流量",
    "search volume",
    "monthly searches",
    "monthly visits",
    "competitor traffic",
)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title_parts = []
        self.in_title = False
        self.skip_depth = 0
        self.visible_parts = []
        self.meta_descriptions = []
        self.canonicals = []
        self.audio_sources = []
        self.audio_controls = []
        self.links = []
        self.download_hrefs = []
        self.copy_urls = []
        self.script_sources = []
        self.stylesheet_hrefs = []
        self.viewports = []
        self.skip_links = []
        self.nav_toggles = []
        self.ids = set()
        self.labels = set()
        self.has_search_form = False
        self.has_search_input = False
        self.search_input_ids = set()
        self.has_trending = False
        self.has_new_sounds = False
        self.collection_mode = None
        self.collection_key = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        tag = tag.lower()

        if "id" in attrs:
            self.ids.add(attrs["id"])

        if tag == "title":
            self.in_title = True
        elif tag == "script":
            self.script_sources.append(attrs.get("src", "").strip())
            self.skip_depth += 1
        elif tag == "style":
            self.skip_depth += 1
        elif tag == "meta":
            if attrs.get("name", "").strip().lower() == "description":
                self.meta_descriptions.append(attrs.get("content", "").strip())
            if attrs.get("name", "").strip().lower() == "viewport":
                self.viewports.append(attrs.get("content", "").strip())
        elif tag == "link":
            rel = attrs.get("rel", "").lower().split()
            if "canonical" in rel:
                self.canonicals.append(attrs.get("href", "").strip())
            if "stylesheet" in rel:
                self.stylesheet_hrefs.append(attrs.get("href", "").strip())
        elif tag == "audio":
            self.audio_sources.append(attrs.get("src", "").strip())
            self.audio_controls.append("controls" in attrs)
        elif tag == "a":
            href = attrs.get("href", "").strip()
            self.links.append(href)
            if "skip-link" in attrs.get("class", "").split():
                self.skip_links.append(href)
            if "download" in attrs:
                self.download_hrefs.append(href)
        elif tag == "button":
            if "data-copy-url" in attrs:
                self.copy_urls.append(attrs.get("data-copy-url", "").strip())
            classes = attrs.get("class", "").split()
            if "nav-toggle" in classes:
                self.nav_toggles.append(attrs)
        elif tag == "label":
            if attrs.get("for"):
                self.labels.add(attrs["for"])
        elif tag == "script":
            self.script_sources.append(attrs.get("src", "").strip())
        elif tag == "form" and "data-sound-search" in attrs:
            self.has_search_form = True
        elif tag == "input" and attrs.get("type", "").lower() == "search":
            self.has_search_input = True
            if attrs.get("id"):
                self.search_input_ids.add(attrs["id"])

        if "data-trending-sounds" in attrs:
            self.has_trending = True
        if "data-new-sounds" in attrs:
            self.has_new_sounds = True
        if "data-catalog-collection" in attrs:
            self.collection_mode = attrs.get("data-mode")
            self.collection_key = attrs.get("data-key")

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "title":
            self.in_title = False
        elif tag in ("script", "style") and self.skip_depth:
            self.skip_depth -= 1

    def handle_data(self, data):
        if self.in_title:
            self.title_parts.append(data)
        if not self.skip_depth:
            self.visible_parts.append(data)

    @property
    def title(self):
        return " ".join("".join(self.title_parts).split())

    @property
    def text(self):
        return " ".join("".join(self.visible_parts).split())


def fail(errors, message):
    errors.append(message)


def relative_path(path):
    return path.relative_to(ROOT).as_posix()


def page_url(relative):
    if relative == "index.html":
        return "/"
    return "/" + str(Path(relative).parent).replace("\\", "/") + "/"


def parse_pages(errors):
    pages = {}
    for path in sorted(ROOT.rglob("index.html")):
        if any(part.startswith(".") for part in path.relative_to(ROOT).parts):
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            fail(errors, "%s: cannot read UTF-8 HTML: %s" % (relative_path(path), exc))
            continue
        parser = PageParser()
        try:
            parser.feed(text)
            parser.close()
        except Exception as exc:
            fail(errors, "%s: cannot parse HTML: %s" % (relative_path(path), exc))
            continue
        pages[relative_path(path)] = parser
    return pages


def validate_metadata(pages, errors):
    titles = {}
    descriptions = {}
    for relative, page in pages.items():
        expected_canonical = ORIGIN + page_url(relative)

        if not page.title:
            fail(errors, "%s: missing non-empty title" % relative)
        else:
            titles.setdefault(page.title, []).append(relative)

        if len(page.meta_descriptions) != 1:
            fail(errors, "%s: expected exactly one meta description, found %d" % (relative, len(page.meta_descriptions)))
        elif not page.meta_descriptions[0]:
            fail(errors, "%s: meta description is empty" % relative)
        else:
            descriptions.setdefault(page.meta_descriptions[0], []).append(relative)

        if len(page.canonicals) != 1:
            fail(errors, "%s: expected exactly one canonical, found %d" % (relative, len(page.canonicals)))
        elif page.canonicals[0] != expected_canonical:
            fail(errors, "%s: canonical must be %s, found %s" % (relative, expected_canonical, page.canonicals[0]))

    for title, owners in titles.items():
        if len(owners) > 1:
            fail(errors, "duplicate title %r in: %s" % (title, ", ".join(owners)))
    for description, owners in descriptions.items():
        if len(owners) > 1:
            fail(errors, "duplicate meta description in: %s" % ", ".join(owners))


def validate_required_and_catalog_pages(pages, sounds, errors):
    for relative in sorted(REQUIRED_PAGES):
        if relative not in pages:
            fail(errors, "missing required page: %s" % relative)

    catalog_slugs = [sound.get("slug", "") for sound in sounds]
    if any(not slug for slug in catalog_slugs):
        fail(errors, "data/sounds.json contains an empty sound slug")
    duplicates = [slug for slug, count in Counter(catalog_slugs).items() if count > 1]
    if duplicates:
        fail(errors, "data/sounds.json contains duplicate slugs: %s" % ", ".join(duplicates))

    expected_sound_pages = {"sounds/%s/index.html" % slug for slug in catalog_slugs}
    actual_sound_pages = {
        relative for relative in pages
        if relative.startswith("sounds/") and relative.endswith("/index.html")
    }
    for missing in sorted(expected_sound_pages - actual_sound_pages):
        fail(errors, "catalog sound has no landing page: %s" % missing)
    for extra in sorted(actual_sound_pages - expected_sound_pages):
        fail(errors, "landing page does not correspond to a catalog sound: %s" % extra)

    catalog_categories = {sound.get("category") for sound in sounds}
    if catalog_categories != set(CATEGORY_PATHS):
        fail(errors, "catalog categories do not match category page coverage")


def validate_collections(pages, sounds, errors):
    for category, relative in CATEGORY_PATHS.items():
        page = pages.get(relative)
        if not page:
            continue
        if page.collection_mode != "category" or page.collection_key != category:
            fail(errors, "%s: must be a category collection for %s" % (relative, category))
        expected = {"/sounds/%s/" % sound["slug"] for sound in sounds if sound.get("category") == category}
        actual = set(page.links)
        for missing in sorted(expected - actual):
            fail(errors, "%s: category collection is missing %s" % (relative, missing))

    for scene, relative in SCENE_PATHS.items():
        page = pages.get(relative)
        if not page:
            continue
        if page.collection_mode != "scene" or page.collection_key != scene:
            fail(errors, "%s: must be a scene collection for %s" % (relative, scene))
        expected = {"/sounds/%s/" % sound["slug"] for sound in sounds if scene in sound.get("scenes", [])}
        actual = set(page.links)
        for missing in sorted(expected - actual):
            fail(errors, "%s: scene collection is missing %s" % (relative, missing))


def validate_homepage(pages, errors):
    page = pages.get("index.html")
    if not page:
        return
    if not page.has_search_form or not page.has_search_input:
        fail(errors, "index.html: first screen must contain a site search form and search input")
    if not page.has_trending or not page.has_new_sounds:
        fail(errors, "index.html: trending and new-this-week sections are required")
    required_scene_links = {
        "/discord/",
        "/tiktok/",
        "/streaming/",
        "/editing/",
        "/categories/classic-memes/",
    }
    missing = required_scene_links - set(page.links)
    if missing:
        fail(errors, "index.html: missing scene/category links: %s" % ", ".join(sorted(missing)))


def validate_sound_pages(pages, sounds, errors):
    for sound in sounds:
        slug = sound["slug"]
        relative = "sounds/%s/index.html" % slug
        page = pages.get(relative)
        if not page:
            continue
        mp3_url = "/" + str(sound["mp3Path"]).lstrip("/")
        canonical = ORIGIN + "/sounds/%s/" % slug

        if page.audio_sources != [mp3_url]:
            fail(errors, "%s: expected one local audio source %s, found %s" % (relative, mp3_url, page.audio_sources))
        if mp3_url not in page.download_hrefs:
            fail(errors, "%s: missing MP3 download link %s" % (relative, mp3_url))
        if canonical not in page.copy_urls:
            fail(errors, "%s: missing copyable canonical share link" % relative)

        visible = page.text
        required_values = (
            sound.get("name", ""),
            sound.get("memeContext", ""),
            sound.get("sourceUrl", ""),
            sound.get("licenseType", ""),
            sound.get("attributionText", ""),
            "素材来源与许可",
            "署名要求",
            "%g 秒" % sound.get("durationSeconds", 0),
        )
        for value in required_values:
            if not value or value not in visible:
                fail(errors, "%s: sound page does not display required value %r" % (relative, value))

        required = sound.get("attributionRequired")
        if isinstance(required, bool):
            expected_requirement = "是" if required else "否"
            requirement_match = re.search(r"署名要求\s*([^\s，。；]+)", visible)
            if not requirement_match or expected_requirement not in requirement_match.group(1):
                fail(errors, "%s: attribution requirement is not displayed as %s" % (relative, expected_requirement))


def validate_attribution_records(sounds, errors):
    required_fields = (
        "slug",
        "name",
        "sourceType",
        "sourceUrl",
        "licenseType",
        "licenseUrl",
        "attributionText",
    )
    try:
        record_text = ATTRIBUTION_PATH.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        fail(errors, "cannot read attribution record: %s" % exc)
        return

    for sound in sounds:
        for field in required_fields:
            if not sound.get(field):
                fail(errors, "catalog sound %s has no %s record" % (sound.get("slug", "<unknown>"), field))
        if not isinstance(sound.get("attributionRequired"), bool):
            fail(errors, "catalog sound %s has no boolean attributionRequired record" % sound.get("slug", "<unknown>"))
        for value in (sound.get("slug", ""), sound.get("sourceUrl", ""), sound.get("licenseType", ""), sound.get("attributionText", "")):
            if value and value not in record_text:
                fail(errors, "attribution record is missing %r for sound %s" % (value, sound.get("slug", "<unknown>")))


def validate_dependencies(pages, errors):
    for relative, page in pages.items():
        dependencies = page.script_sources + page.stylesheet_hrefs + page.audio_sources
        for dependency in dependencies:
            if dependency.startswith(("http://", "https://", "//")):
                fail(errors, "%s: third-party CDN dependency is not allowed: %s" % (relative, dependency))


def validate_mobile_and_shared_styles(pages, errors):
    css_path = ROOT / "styles.css"
    try:
        css = css_path.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        fail(errors, "styles.css: cannot read shared stylesheet: %s" % exc)
        css = ""

    required_css_markers = (
        "@media (max-width: 700px)",
        ".sound-grid",
        ".container",
        ".skip-link",
        ":focus-visible",
        "prefers-reduced-motion",
    )
    for marker in required_css_markers:
        if marker not in css:
            fail(errors, "styles.css: missing shared responsive/accessibility rule %r" % marker)

    for relative, page in pages.items():
        if not any("width=device-width" in value.lower() for value in page.viewports):
            fail(errors, "%s: missing responsive viewport metadata" % relative)
        if not page.skip_links:
            fail(errors, "%s: missing skip-to-content link" % relative)
        if len(page.stylesheet_hrefs) != 1:
            fail(errors, "%s: expected one shared stylesheet, found %d" % (relative, len(page.stylesheet_hrefs)))
        else:
            href = page.stylesheet_hrefs[0]
            if href.startswith(("http://", "https://", "//")):
                fail(errors, "%s: stylesheet must be local: %s" % (relative, href))
            else:
                if href.startswith("/"):
                    resolved = ROOT / href.lstrip("/")
                else:
                    resolved = (ROOT / relative).parent / href
                try:
                    resolved = resolved.resolve()
                except OSError:
                    resolved = resolved.absolute()
                if resolved != css_path.resolve():
                    fail(errors, "%s: expected shared stylesheet styles.css, found %s" % (relative, href))

        if page.has_search_input and not (page.search_input_ids & page.labels):
            fail(errors, "%s: search input is missing an associated label" % relative)
        if len(page.audio_sources) != len(page.audio_controls):
            fail(errors, "%s: could not determine native audio controls" % relative)
        for index, has_controls in enumerate(page.audio_controls):
            if not has_controls:
                fail(errors, "%s: audio source %d is missing native controls" % (relative, index + 1))

        for toggle in page.nav_toggles:
            controls = toggle.get("aria-controls", "").strip()
            if toggle.get("aria-expanded", "").strip() not in {"true", "false"}:
                fail(errors, "%s: navigation toggle is missing aria-expanded" % relative)
            if not controls or controls not in page.ids:
                fail(errors, "%s: navigation toggle aria-controls does not reference an element" % relative)


def validate_language(pages, errors):
    metric_patterns = (
        re.compile(r"\d+(?:\.\d+)?\s*(?:万|亿)?\s*(?:次访问|访客|访问量|下载量|月搜索|搜索量|搜索次数|流量)", re.I),
        re.compile(r"\d+(?:\.\d+)?[kKmM]?\s+(?:monthly visits|searches|users|downloads|traffic)", re.I),
    )
    for relative, page in pages.items():
        content = "\n".join((page.title, page.text, " ".join(page.meta_descriptions))).casefold()
        for phrase in FORBIDDEN_MARKETING:
            if phrase.casefold() in content:
                fail(errors, "%s: forbidden competitor or absolute marketing wording: %r" % (relative, phrase))
        for phrase in FORBIDDEN_METRICS:
            if phrase.casefold() in content:
                fail(errors, "%s: forbidden unverified traffic or search metric wording: %r" % (relative, phrase))
        for pattern in metric_patterns:
            if pattern.search(content):
                fail(errors, "%s: contains an unverified numeric traffic or search-volume claim" % relative)


def validate_sitemap(pages, errors):
    sitemap_path = ROOT / "sitemap.xml"
    try:
        root = ET.fromstring(sitemap_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ET.ParseError) as exc:
        fail(errors, "sitemap.xml: cannot parse sitemap: %s" % exc)
        return

    namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    locations = [node.text.strip() for node in root.findall(".//%sloc" % namespace) if node.text and node.text.strip()]
    duplicates = [url for url, count in Counter(locations).items() if count > 1]
    if duplicates:
        fail(errors, "sitemap.xml: duplicate URLs: %s" % ", ".join(duplicates))
    for url in locations:
        if not url.startswith(ORIGIN + "/"):
            fail(errors, "sitemap.xml: URL is not an absolute soundboard.guru URL: %s" % url)

    expected = {ORIGIN + page_url(relative) for relative in pages}
    actual = set(locations)
    for missing in sorted(expected - actual):
        fail(errors, "sitemap.xml: missing page %s" % missing)
    for extra in sorted(actual - expected):
        fail(errors, "sitemap.xml: contains unknown or duplicate page %s" % extra)


def validate_robots(errors):
    robots_path = ROOT / "robots.txt"
    try:
        robots = robots_path.read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        fail(errors, "robots.txt: cannot read file: %s" % exc)
        return
    if not re.search(r"(?im)^User-agent:\s*\*\s*$", robots):
        fail(errors, "robots.txt: missing User-agent: * directive")
    if not re.search(r"(?im)^Allow:\s*/\s*$", robots):
        fail(errors, "robots.txt: missing Allow: / directive")
    if not re.search(r"(?im)^Sitemap:\s*https://soundboard\.guru/sitemap\.xml\s*$", robots):
        fail(errors, "robots.txt: missing soundboard.guru sitemap declaration")


def main():
    errors = []
    try:
        catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        print("ERROR: data/sounds.json: cannot read catalog: %s" % exc)
        return 1

    sounds = catalog.get("sounds", [])
    if not isinstance(sounds, list) or not sounds:
        print("ERROR: data/sounds.json: sounds must be a non-empty array")
        return 1

    pages = parse_pages(errors)
    if not pages:
        errors.append("no HTML pages were discovered")

    validate_required_and_catalog_pages(pages, sounds, errors)
    validate_metadata(pages, errors)
    validate_homepage(pages, errors)
    validate_collections(pages, sounds, errors)
    validate_sound_pages(pages, sounds, errors)
    validate_attribution_records(sounds, errors)
    validate_dependencies(pages, errors)
    validate_mobile_and_shared_styles(pages, errors)
    validate_language(pages, errors)
    validate_sitemap(pages, errors)
    validate_robots(errors)

    if errors:
        print("Site validation failed with %d error(s):" % len(errors))
        for error in errors:
            print("- %s" % error)
        return 1

    print("Site validation passed: %d HTML pages, %d catalog sounds, sitemap and robots are consistent." % (len(pages), len(sounds)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
