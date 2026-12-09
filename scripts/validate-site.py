#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Soundboard 全站静态校验器（仅依赖 Python 标准库）。

校验项：
  1. 可索引页面覆盖：首页、四个场景页、分类页、全部声音落地页、法务页、联系页；
  2. 每个可索引页面有唯一 title 与 meta description；声音落地页必须有指向
     https://soundboard.guru/sounds/<slug>/ 的 canonical，其余页面 canonical
     （如存在）必须使用站点绝对 URL；
  3. 声音落地页与 data/sounds.json 一一对应：包含播放、下载 MP3、可复制分享链接，
     并展示来源、许可类型、署名要求与署名文本；
  4. 场景页与分类页覆盖各自场景的声音集合，且不串场；
  5. data/sounds.json 每个条目在 docs/shipsite/changes/soundboard-attribution.md
     中有来源、许可类型与署名记录；
  6. robots.txt 允许抓取全站并声明 sitemap.xml；sitemap.xml 覆盖全部可索引页面，
     使用 soundboard.guru 绝对 URL 且无重复；
  7. 拒绝竞品对比、最优/领先/唯一/低价等绝对化营销措辞与未经核实的流量数字；
  8. 页面不依赖第三方 CDN、包管理器或服务端渲染即可提供搜索、播放与下载。

用法：python3 scripts/validate-site.py
退出码：0 通过，1 失败。
"""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://soundboard.guru"
ATTRIBUTION_DOC = "docs/shipsite/changes/soundboard-attribution.md"

SCENES = ("discord", "tiktok", "streaming", "editing")
SCENE_PAGES = {
    "discord": "discord/index.html",
    "tiktok": "tiktok/index.html",
    "streaming": "streaming/index.html",
    "editing": "editing/index.html",
    "classic": "categories/classic-memes/index.html",
}

errors = []


def error(message):
    errors.append(message)


def read_text(rel):
    path = ROOT / rel
    if not path.is_file():
        error("缺少文件: %s" % rel)
        return None
    return path.read_text(encoding="utf-8")


TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S | re.I)
DESC_RE = re.compile(r'<meta\s+name="description"\s+content="([^"]*)"', re.I)
CANON_RE = re.compile(r'<link\s+rel="canonical"\s+href="([^"]*)"', re.I)
HREF_RE = re.compile(r'href="([^"]+)"')
SOUND_LINK_RE = re.compile(r'href="(/sounds/([^/]+)/)"')

BANNED_ABSOLUTE = (
    ["最优", "最好", "最佳", "领先", "唯一", "低价", "最便宜", "顶级",
     "首选", "之王", "全网第一", "行业第一", "史上第一"]
    + [r"\bno\.?\s?1\b", r"\bnumber\s?one\b", r"\btop\s?1\b", r"#1",
       r"\bbest\b", r"\bleading\b", r"\bcheapest\b"]
)
BANNED_COMPARE = (
    ["竞品", "对比", "优于", "胜过", "碾压", "吊打", "完爆", "秒杀"]
    + [r"\bbetter\s?than\b", r"\bcompares?\b"]
)
TRAFFIC_RE = re.compile(
    r"\d[\d,.]*\s*[万亿]?\s*次?\s*(?:搜索|流量|访问|月活|点击|下载|用户)"
    r"|(?:搜索量|流量|月活|访问量|下载量|用户数|播放量)\s*[:：]?\s*\d"
    r"|\d[\d,.]*\s*[万亿]\s*\+"
)
ASSET_TAG_RE = re.compile(r"<(script|audio|img|source|link)\b[^>]*>", re.I)
SRC_HREF_RE = re.compile(r'\b(?:src|href)="(https?://[^"]+)"', re.I)
CDN_HINTS = ("cdn", "unpkg", "jsdelivr", "cdnjs", "googleapis", "npmjs",
             "node_modules", "require(", "import ", "__NEXT_DATA__", "_next/")


def page_url(rel):
    if rel == "index.html":
        return BASE_URL + "/"
    return BASE_URL + "/" + rel[: -len("index.html")] + "/"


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
    for rel in ["index.html"] + list(SCENE_PAGES.values()) + ["legal/index.html", "contact/index.html"]:
        text = read_text(rel)
        if text is not None:
            pages[rel] = text
    for base in ("categories", "sounds"):
        directory = ROOT / base
        if not directory.is_dir():
            error("缺少目录: %s/" % base)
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
            error("%s 缺少 <title>" % rel)
        else:
            title = m.group(1).strip()
            if not title:
                error("%s 的 title 为空" % rel)
            elif title in seen_titles:
                error("title 重复: %s（%s 与 %s）" % (title, seen_titles[title], rel))
            else:
                seen_titles[title] = rel
        d = DESC_RE.search(text)
        if not d:
            error("%s 缺少 meta description" % rel)
        else:
            desc = d.group(1).strip()
            if not desc:
                error("%s 的 meta description 为空" % rel)
            elif desc in seen_descs:
                error("meta description 重复: %s（%s 与 %s）" % (desc, seen_descs[desc], rel))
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
                error("%s canonical 应为 %s，实际为 %r" % (rel, expected, canon))
        elif canon is not None and not canon.startswith(BASE_URL):
            error("%s canonical 必须使用 %s 绝对 URL，实际为 %r" % (rel, BASE_URL, canon))


def check_sound_pages(pages, by_slug):
    for rel, text in pages.items():
        if not rel.startswith("sounds/"):
            continue
        slug = rel.split("/")[1]
        sound = by_slug.get(slug)
        if sound is None:
            error("%s 不在 data/sounds.json 中（多余落地页）" % rel)
            continue
        name = sound.get("name") or slug
        if name not in text:
            error("%s 缺少声音名 %s" % (rel, name))
        if not re.search(r'<audio\b[^>]*\bsrc="([^"]+\.mp3)"', text, re.I):
            error("%s 缺少 <audio> 播放链接" % rel)
        dl = re.search(r'<a\b[^>]*\bdownload\b[^>]*\bhref="([^"]+\.mp3)"', text, re.I) or \
            re.search(r'<a\b[^>]*\bhref="([^"]+\.mp3)"[^>]*\bdownload\b', text, re.I)
        if not dl:
            error("%s 缺少「下载 MP3」链接" % rel)
        if "data-copy-link" not in text:
            error("%s 缺少可复制的分享链接按钮" % rel)
        for term in ("来源", "许可类型", "署名要求", "署名文本"):
            if term not in text:
                error("%s 缺少署名信息项「%s」" % (rel, term))
        if sound.get("license") and sound["license"] not in text:
            error("%s 未展示许可类型 %s" % (rel, sound["license"]))
        if sound.get("attribution_text") and sound["attribution_text"] not in text:
            error("%s 未展示署名文本" % rel)


# 分类目录名 → 场景名：categories/<目录名>/index.html 必须映射到已知场景
CATEGORY_SCENES = {
    "discord": "discord",
    "tiktok": "tiktok",
    "streaming": "streaming",
    "editing": "editing",
    "classic-memes": "classic",
}


def check_directories(pages, sounds, by_slug):
    # 场景页与分类页统一按「页面 → 场景」映射做覆盖与串场检查
    scene_pages = {}
    for scene, rel in SCENE_PAGES.items():
        scene_pages[rel] = scene
    for category, scene in CATEGORY_SCENES.items():
        scene_pages["categories/%s/index.html" % category] = scene
    for rel, scene in scene_pages.items():
        text = pages.get(rel)
        if text is None:
            continue
        scene_sounds = [s for s in sounds if scene in s.get("scenes", [])]
        if not scene_sounds:
            error("%s 对应的场景 %s 没有任何声音" % (rel, scene))
            continue
        for s in scene_sounds:
            if ("/sounds/%s/" % s["slug"]) not in text:
                error("%s 缺少本场景声音 %s 的入口" % (rel, s["slug"]))
        for m in SOUND_LINK_RE.finditer(text):
            slug = m.group(2)
            entry = by_slug.get(slug)
            if entry is None:
                error("%s 链接到目录外声音 %s" % (rel, slug))
            elif scene not in entry.get("scenes", []):
                error("%s 串场列出非本场景声音 %s" % (rel, slug))
    for rel in pages:
        if rel.startswith("categories/") and rel not in scene_pages:
            error("存在未映射到场景的分类页 %s" % rel)


def check_index(pages):
    text = pages.get("index.html")
    if text is None:
        return
    if 'id="search-form"' not in text:
        error("首页缺少站内搜索框 (#search-form)")
    for target in ("/discord/", "/tiktok/", "/streaming/", "/editing/", "/categories/classic-memes/"):
        if target not in text:
            error("首页缺少分类/场景入口 %s" % target)
    for hint in ("assets/catalog.js", "scripts/soundboard.js"):
        if hint not in text:
            error("首页未引用本地脚本 %s（搜索、播放与下载需离线可用）" % hint)
    for href in HREF_RE.findall(text):
        if not href.startswith("/") or href.startswith("//"):
            continue
        target = url_to_page(href)
        if target not in pages:
            error("首页链接 %s 指向不存在的页面 %s" % (href, target))


def check_attribution_doc(by_slug):
    text = read_text(ATTRIBUTION_DOC)
    if text is None:
        return
    for slug, sound in by_slug.items():
        if slug not in text:
            error("署名记录 %s 缺少 slug %s" % (ATTRIBUTION_DOC, slug))
        if sound.get("license") and sound["license"] not in text:
            error("署名记录 %s 缺少 %s 的许可类型 %s" % (ATTRIBUTION_DOC, slug, sound["license"]))
        if sound.get("attribution_text") and sound["attribution_text"] not in text:
            error("署名记录 %s 缺少 %s 的署名文本" % (ATTRIBUTION_DOC, slug))


def check_robots():
    text = read_text("robots.txt")
    if text is None:
        return
    if not re.search(r"^\s*user-agent\s*:\s*\*\s*$", text, re.M | re.I):
        error("robots.txt 未对任意 User-agent 开放抓取")
    if re.search(r"^\s*disallow\s*:\s*/\s*$", text, re.M | re.I):
        error("robots.txt 禁止抓取全站")
    m = re.search(r"^\s*sitemap\s*:\s*(\S+)\s*$", text, re.M | re.I)
    if not m:
        error("robots.txt 未声明 Sitemap 地址")
    elif m.group(1) != BASE_URL + "/sitemap.xml":
        error("robots.txt 声明的 Sitemap 地址错误: %s" % m.group(1))


def check_sitemap(expected_urls):
    text = read_text("sitemap.xml")
    if text is None:
        return
    try:
        root = ET.fromstring(text)
    except ET.ParseError as exc:
        error("sitemap.xml 不是合法 XML: %s" % exc)
        return
    locs = [el.text.strip() for el in root.iter() if el.tag == "loc" or el.tag.endswith("}loc")]
    if not locs:
        error("sitemap.xml 没有任何 <loc> URL")
        return
    if len(locs) != len(set(locs)):
        error("sitemap.xml 存在重复 URL")
    for u in locs:
        if not u.startswith(BASE_URL + "/"):
            error("sitemap.xml URL 必须使用 %s 绝对地址: %s" % (BASE_URL, u))
    for u in sorted(expected_urls - set(locs)):
        error("sitemap.xml 缺少页面 %s" % u)
    for u in sorted(set(locs) - expected_urls):
        error("sitemap.xml 包含不存在的页面 %s" % u)


def check_copy_and_assets(pages):
    for rel, text in pages.items():
        for pattern in BANNED_ABSOLUTE:
            m = re.search(pattern, text, re.I)
            if m:
                error("%s 包含绝对化营销措辞 %r" % (rel, m.group(0)))
        for pattern in BANNED_COMPARE:
            m = re.search(pattern, text, re.I)
            if m:
                error("%s 包含竞品对比措辞 %r" % (rel, m.group(0)))
        m = TRAFFIC_RE.search(text)
        if m:
            error("%s 引用未经核实的流量数字 %r" % (rel, m.group(0)))
        for m in re.finditer(r"<(script|audio|img|source|link)\b[^>]*>", text, re.I):
            tag = m.group(0)
            if re.search(r'rel="canonical"', tag, re.I):
                continue
            am = SRC_HREF_RE.search(tag)
            if am:
                error("%s 引用外部资源 %s（不得依赖第三方 CDN）" % (rel, am.group(1)))
        for hint in CDN_HINTS:
            if hint in text:
                error("%s 出现 %r（不得依赖包管理器或服务端渲染）" % (rel, hint))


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
        error("data/sounds.json 不是合法 JSON: %s" % exc)
    for s in sounds:
        slug = s.get("slug")
        if not slug:
            error("data/sounds.json 存在缺少 slug 的条目")
            continue
        if slug in by_slug:
            error("data/sounds.json slug 重复: %s" % slug)
            continue
        by_slug[slug] = s
        for key in ("source_url", "license", "attribution_text", "attribution_required", "scenes"):
            if not s.get(key):
                error("data/sounds.json 条目 %s 缺少 %s 记录" % (slug, key))
    return sounds, by_slug


def main():
    sounds, by_slug = load_catalog()
    pages = collect_pages()

    for slug in by_slug:
        if ("sounds/%s/index.html" % slug) not in pages:
            error("目录声音 %s 缺少落地页 sounds/%s/index.html" % (slug, slug))
    for rel in pages:
        if rel.startswith("sounds/") and rel.split("/")[1] not in by_slug:
            error("%s 不在 data/sounds.json 中（目录与落地页不一一对应）" % rel)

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

    print("Soundboard 全站静态校验：可索引页面 %d 个" % len(pages))
    if errors:
        print("校验失败，共 %d 个问题：" % len(errors))
        for item in errors:
            print("  - " + item)
        return 1
    print("全部校验通过：页面覆盖、唯一 title/description、canonical、目录对应、"
          "播放与下载链接、许可署名、robots/sitemap 覆盖与文案合规。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
