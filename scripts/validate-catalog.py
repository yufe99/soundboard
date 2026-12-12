#!/usr/bin/env python3
"""Validate the Soundboard sound catalog (data/sounds.json).

Checks:
  * JSON structure and required fields
  * Required license / attribution fields
  * Category coverage (meme, funny, discord, gaming, classroom, horror)
  * Audio file existence, non-empty, and one-to-one with the catalog
  * Rejects market-traffic / search-volume fields
"""
import json
import os
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOUNDS_PATH = os.path.join(REPO_ROOT, "data", "sounds.json")
AUDIO_DIR = os.path.join(REPO_ROOT, "assets", "audio")

REQUIRED_FIELDS = [
    "slug", "name", "description", "tags", "scenes",
    "source_url", "license", "attribution_required", "attribution_text",
    "duration_seconds", "audio_path", "added_date",
]
LICENSE_FIELDS = ["source_url", "license", "attribution_required", "attribution_text"]
SCENES = {"meme", "funny", "discord", "gaming", "classroom", "horror"}
FORBIDDEN_KEYS = {
    "search_volume", "search_volume_monthly", "search_volume_global",
    "search_volume_local", "search_volume_us", "search_volume_uk",
    "traffic", "monthly_traffic", "visits", "clicks", "impressions",
    "competitor_traffic", "competitors_traffic", "competitor_traffic_monthly",
    "market_share", "market_traffic", "traffic_estimate", "avg_traffic",
    "estimated_traffic", "keyword_difficulty", "kc",
}


def fail(msg):
    print("FAIL: " + msg)
    sys.exit(1)


def check_forbidden(obj, label):
    for key in obj:
        if key.lower() in FORBIDDEN_KEYS:
            fail("%s contains forbidden market/traffic field '%s'" % (label, key))


def main():
    if not os.path.isfile(SOUNDS_PATH):
        fail("data/sounds.json not found")
    with open(SOUNDS_PATH, encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, dict) or "sounds" not in data:
        fail("top-level must be an object with a 'sounds' array")
    check_forbidden(data, "top level")
    sounds = data["sounds"]
    if not isinstance(sounds, list):
        fail("'sounds' must be a list")
    if len(sounds) < 8:
        fail("catalog must contain at least 8 sounds, found %d" % len(sounds))

    slugs = set()
    paths = set()
    scene_counts = {s: 0 for s in SCENES}

    for idx, sound in enumerate(sounds):
        if not isinstance(sound, dict):
            fail("sound #%d is not an object" % idx)
        label = "sound #%d" % idx
        for key in REQUIRED_FIELDS:
            if key not in sound:
                fail("%s missing required field '%s'" % (label, key))
        check_forbidden(sound, label)

        slug = sound["slug"]
        if not isinstance(slug, str) or not slug.strip():
            fail("%s has invalid slug" % label)
        if slug in slugs:
            fail("duplicate slug: %s" % slug)
        slugs.add(slug)

        audio_path = sound["audio_path"]
        expected = "assets/audio/%s.mp3" % slug
        if audio_path != expected:
            fail("sound %s audio_path must be '%s', got '%s'" % (slug, expected, audio_path))
        if audio_path in paths:
            fail("duplicate audio_path: %s" % audio_path)
        paths.add(audio_path)

        for key in LICENSE_FIELDS:
            val = sound.get(key)
            if val is None or (isinstance(val, str) and val.strip() == ""):
                fail("sound %s missing license/attribution field '%s'" % (slug, key))
        if not isinstance(sound["attribution_required"], bool):
            fail("sound %s attribution_required must be boolean" % slug)

        scenes = sound["scenes"]
        if not isinstance(scenes, list) or not scenes:
            fail("sound %s must have a non-empty scenes list" % slug)
        for sc in scenes:
            if sc not in SCENES:
                fail("sound %s has unknown scene '%s'" % (slug, sc))
            scene_counts[sc] += 1

        full = os.path.join(REPO_ROOT, audio_path)
        if not os.path.isfile(full):
            fail("audio file missing for %s: %s" % (slug, audio_path))
        if os.path.getsize(full) == 0:
            fail("audio file empty for %s: %s" % (slug, audio_path))

    for sc in SCENES:
        if scene_counts[sc] < 1:
            fail("scene '%s' has no sounds" % sc)

    if os.path.isdir(AUDIO_DIR):
        for fn in os.listdir(AUDIO_DIR):
            if not fn.endswith(".mp3"):
                continue
            base = fn[:-4]
            if base not in slugs:
                fail("orphan audio file not in catalog: %s" % fn)

    print("OK: catalog valid (%d sounds, scenes: %s)" % (
        len(sounds),
        ", ".join("%s=%d" % (k, v) for k, v in sorted(scene_counts.items())),
    ))


if __name__ == "__main__":
    main()
