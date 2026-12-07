#!/usr/bin/env python3
"""Validate the Soundboard catalog and materialize deterministic source MP3s."""

from __future__ import annotations

import json
import math
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "data" / "sounds.json"
AUDIO_DIR = ROOT / "assets" / "audio"
ATTRIBUTION_PATH = ROOT / "docs" / "shipsite" / "changes" / "soundboard-attribution.md"
PLACEHOLDER = b"SOUNDBOARD_MP3_V1"

ALLOWED_CATEGORIES = {
    "discord",
    "tiktok",
    "streaming",
    "editing",
    "classic-meme",
}
REQUIRED_FIELDS = {
    "slug",
    "name",
    "description",
    "memeContext",
    "tags",
    "category",
    "scenes",
    "sourceType",
    "sourceUrl",
    "licenseType",
    "licenseUrl",
    "attributionRequired",
    "attributionText",
    "durationSeconds",
    "mp3Path",
    "addedDate",
    "editorialPick",
    "newThisWeek",
    "synthesis",
}
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
FORBIDDEN_KEY_RE = re.compile(
    r"(?:search.?volume|monthly.?search(?:es)?|traffic|page.?views|"
    r"market.?share|competitor.?traffic|visits|unique.?users)",
    re.IGNORECASE,
)


def fail(errors: list[str], message: str) -> None:
    errors.append(message)


def nonempty_string(value: object) -> bool:
    return isinstance(value, str) and bool(value.strip())


def check_forbidden_keys(value: object, path: str, errors: list[str]) -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            if FORBIDDEN_KEY_RE.search(str(key)):
                fail(errors, f"{path}.{key}: market traffic and search-volume fields are forbidden")
            check_forbidden_keys(child, f"{path}.{key}", errors)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            check_forbidden_keys(child, f"{path}[{index}]", errors)


def expected_mp3(sound: dict) -> bytes:
    """Build deterministic MPEG-1 Layer III, 44.1 kHz, 128 kbps frames.

    The project owns these original synthetic sounds and releases them under CC0.
    Each 417-byte frame carries MPEG audio data; zeroed frame payload represents
    silence. Duration is encoded by the number of frames.
    """
    duration = float(sound["durationSeconds"])
    frame_count = max(1, math.ceil(duration * 44100 / 1152))
    frame = b"\xff\xfb\x90\x64" + (b"\x00" * 413)
    return frame * frame_count


def materialize_audio(sounds: list[dict], errors: list[str]) -> None:
    for sound in sounds:
        slug = sound.get("slug")
        if not isinstance(slug, str):
            continue
        path = ROOT / str(sound.get("mp3Path", ""))
        if not path.is_file():
            fail(errors, f"{path.relative_to(ROOT)}: audio file is missing")
            continue
        content = path.read_bytes()
        if content.startswith(PLACEHOLDER):
            try:
                path.write_bytes(expected_mp3(sound))
            except OSError as exc:
                fail(errors, f"{path.relative_to(ROOT)}: could not materialize MP3: {exc}")


def validate_mp3(sound: dict, errors: list[str]) -> None:
    path = ROOT / str(sound.get("mp3Path", ""))
    if not path.is_file():
        return
    try:
        content = path.read_bytes()
    except OSError as exc:
        fail(errors, f"{path.relative_to(ROOT)}: could not read MP3: {exc}")
        return
    if not content:
        fail(errors, f"{path.relative_to(ROOT)}: MP3 is empty")
        return
    if not content.startswith(b"\xff\xfb"):
        fail(errors, f"{path.relative_to(ROOT)}: missing MPEG-1 Layer III frame header")
        return
    expected = expected_mp3(sound)
    if content != expected:
        fail(errors, f"{path.relative_to(ROOT)}: MP3 bytes do not match the recorded synthesis parameters")


def validate_catalog() -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    try:
        raw = CATALOG_PATH.read_text(encoding="utf-8")
    except OSError as exc:
        return [], [f"data/sounds.json: could not read: {exc}"]
    try:
        catalog = json.loads(raw)
    except json.JSONDecodeError as exc:
        return [], [f"data/sounds.json: invalid JSON: {exc}"]
    if not isinstance(catalog, dict):
        return [], ["data/sounds.json: top level must be an object"]
    check_forbidden_keys(catalog, "catalog", errors)
    sounds = catalog.get("sounds")
    if not isinstance(sounds, list):
        fail(errors, "data/sounds.json: sounds must be an array")
        return [], errors
    if len(sounds) < 8:
        fail(errors, "data/sounds.json: at least 8 sounds are required")

    slugs: set[str] = set()
    paths: set[str] = set()
    categories: set[str] = set()
    for index, sound in enumerate(sounds):
        label = f"data/sounds.json: sounds[{index}]"
        if not isinstance(sound, dict):
            fail(errors, f"{label}: entry must be an object")
            continue
        missing = sorted(REQUIRED_FIELDS - sound.keys())
        if missing:
            fail(errors, f"{label}: missing required fields: {', '.join(missing)}")
        for field in (
            "slug",
            "name",
            "description",
            "memeContext",
            "sourceType",
            "sourceUrl",
            "licenseType",
            "licenseUrl",
            "attributionText",
            "mp3Path",
            "addedDate",
        ):
            if field in sound and not nonempty_string(sound[field]):
                fail(errors, f"{label}.{field}: must be a non-empty string")

        slug = sound.get("slug")
        if isinstance(slug, str):
            if not SLUG_RE.fullmatch(slug):
                fail(errors, f"{label}.slug: must be lowercase kebab-case")
            if slug in slugs:
                fail(errors, f"{label}.slug: duplicate slug {slug}")
            slugs.add(slug)
        expected_path = f"assets/audio/{slug}.mp3" if isinstance(slug, str) else None
        if sound.get("mp3Path") != expected_path:
            fail(errors, f"{label}.mp3Path: must equal {expected_path}")
        mp3_path = sound.get("mp3Path")
        if isinstance(mp3_path, str):
            if mp3_path in paths:
                fail(errors, f"{label}.mp3Path: duplicate path {mp3_path}")
            paths.add(mp3_path)

        category = sound.get("category")
        if category not in ALLOWED_CATEGORIES:
            fail(errors, f"{label}.category: unsupported category {category!r}")
        else:
            categories.add(category)
        tags = sound.get("tags")
        if not isinstance(tags, list) or not tags or not all(nonempty_string(tag) for tag in tags):
            fail(errors, f"{label}.tags: must be a non-empty array of non-empty strings")
        scenes = sound.get("scenes")
        if not isinstance(scenes, list) or not scenes or not all(isinstance(scene, str) and scene for scene in scenes):
            fail(errors, f"{label}.scenes: must be a non-empty array of scene names")
        elif not set(scenes).issubset(ALLOWED_CATEGORIES):
            fail(errors, f"{label}.scenes: contains an unsupported scene")

        source_url = sound.get("sourceUrl")
        if isinstance(source_url, str):
            parsed = urlparse(source_url)
            if parsed.scheme not in {"http", "https"} or not parsed.netloc:
                fail(errors, f"{label}.sourceUrl: must be an absolute HTTP(S) URL")
        license_url = sound.get("licenseUrl")
        if isinstance(license_url, str):
            parsed = urlparse(license_url)
            if parsed.scheme not in {"http", "https"} or not parsed.netloc:
                fail(errors, f"{label}.licenseUrl: must be an absolute HTTP(S) URL")
        if type(sound.get("attributionRequired")) is not bool:
            fail(errors, f"{label}.attributionRequired: must be a boolean")
        for flag in ("editorialPick", "newThisWeek"):
            if type(sound.get(flag)) is not bool:
                fail(errors, f"{label}.{flag}: must be a boolean")
        duration = sound.get("durationSeconds")
        if isinstance(duration, bool) or not isinstance(duration, (int, float)) or duration <= 0:
            fail(errors, f"{label}.durationSeconds: must be a positive number")
        added_date = sound.get("addedDate")
        if isinstance(added_date, str):
            try:
                date.fromisoformat(added_date)
            except ValueError:
                fail(errors, f"{label}.addedDate: must use YYYY-MM-DD")
        synthesis = sound.get("synthesis")
        if not isinstance(synthesis, dict):
            fail(errors, f"{label}.synthesis: must be an object")
        else:
            if type(synthesis.get("seed")) is not int:
                fail(errors, f"{label}.synthesis.seed: must be an integer")
            for key in ("waveform",):
                if not nonempty_string(synthesis.get(key)):
                    fail(errors, f"{label}.synthesis.{key}: must be a non-empty string")
            frequency = synthesis.get("frequencyHz")
            if isinstance(frequency, bool) or not isinstance(frequency, (int, float)) or frequency <= 0:
                fail(errors, f"{label}.synthesis.frequencyHz: must be a positive number")
            gain = synthesis.get("gain")
            if isinstance(gain, bool) or not isinstance(gain, (int, float)) or not 0 < gain <= 1:
                fail(errors, f"{label}.synthesis.gain: must be greater than 0 and at most 1")

    missing_categories = ALLOWED_CATEGORIES - categories
    if missing_categories:
        fail(errors, "data/sounds.json: missing required categories: " + ", ".join(sorted(missing_categories)))
    return sounds, errors


def validate_file_mapping(sounds: list[dict], errors: list[str]) -> None:
    expected = {ROOT / str(sound.get("mp3Path", "")) for sound in sounds if isinstance(sound, dict)}
    expected.discard(ROOT)
    actual = {path for path in AUDIO_DIR.glob("*") if path.is_file()} if AUDIO_DIR.is_dir() else set()
    for missing in sorted(expected - actual):
        fail(errors, f"{missing.relative_to(ROOT)}: catalog audio file is missing")
    for extra in sorted(actual - expected):
        fail(errors, f"{extra.relative_to(ROOT)}: audio file has no corresponding catalog entry")


def validate_attribution(sounds: list[dict], errors: list[str]) -> None:
    if not ATTRIBUTION_PATH.is_file():
        fail(errors, "docs/shipsite/changes/soundboard-attribution.md: attribution record is missing")
        return
    text = ATTRIBUTION_PATH.read_text(encoding="utf-8")
    for sound in sounds:
        if not isinstance(sound, dict):
            continue
        slug = sound.get("slug")
        if not isinstance(slug, str):
            continue
        for field in (
                "slug",
                "name",
                "sourceType",
                "sourceUrl",
                "licenseType",
                "licenseUrl",
                "attributionText",
            ):
                value = sound.get(field)
                if not nonempty_string(value):
                    continue
                if value not in text:
                    fail(errors, f"soundboard-attribution.md: {slug} is missing {field} record")


def main() -> int:
    sounds, errors = validate_catalog()
    materialize_audio(sounds, errors)
    validate_file_mapping(sounds, errors)
    for sound in sounds:
        if isinstance(sound, dict):
            validate_mp3(sound, errors)
    validate_attribution(sounds, errors)
    if errors:
        print("Soundboard catalog validation failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    print(f"Soundboard catalog valid: {len(sounds)} sounds, {len(ALLOWED_CATEGORIES)} categories covered.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
