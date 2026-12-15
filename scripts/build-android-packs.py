#!/usr/bin/env python3
"""Port tele desktop's 60fps Lottie mascot rigs onto the Android gradient orb.

Reads the desktop sticker/emoji TGS files (from /tmp/desktop-packs-live or
public/brand/emoji/{sticker,emoji}/), replaces the speech-bubble path with the
Android circular gradient orb, positions and tilts the animated face group
(eyes + glasses/blush/tears/spirals/crosses/sparkles/band/code) into the
upper-left quadrant (matching android-adaptive), preserves all squash/stretch,
head motion, eye morphs and props, and outputs:
  - public/brand/emoji/android-sticker/ (37 .tgs: 34 emotions + 3 badges)
  - public/brand/emoji/android-emoji/   (34 .tgs: 34 emotions)
  - ../dist/android-tgs-packs/{tele-android-stickers,tele-android-animated-emoji}.zip
  - ../Telegram/TMessagesProj/src/main/res/raw/tele_mascot_*.json (7 files)

Leaves android-adaptive untouched.
"""

import copy
import glob
import gzip
import json
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKSPACE = os.path.dirname(ROOT)
LIVE_STICKER_DIR = "/tmp/desktop-packs-live/sticker"
LIVE_EMOJI_DIR = "/tmp/desktop-packs-live/emoji"
DESKTOP_STICKER_DIR = os.path.join(ROOT, "public/brand/emoji/sticker")
DESKTOP_EMOJI_DIR = os.path.join(ROOT, "public/brand/emoji/emoji")
ANDROID_STICKER_DIR = os.path.join(ROOT, "public/brand/emoji/android-sticker")
ANDROID_EMOJI_DIR = os.path.join(ROOT, "public/brand/emoji/android-emoji")
DIST_STICKER_DIR = os.path.join(ROOT, "dist/brand/emoji/android-sticker")
DIST_EMOJI_DIR = os.path.join(ROOT, "dist/brand/emoji/android-emoji")
PACKS_DIR = os.path.join(WORKSPACE, "dist/android-tgs-packs")
APP_RAW_DIR = os.path.join(WORKSPACE, "Telegram/TMessagesProj/src/main/res/raw")

EMOTIONS = [
    "look",
    "blink",
    "wink",
    "happy",
    "laughing",
    "nod",
    "shake",
    "thinking",
    "typing",
    "notes",
    "blush",
    "love",
    "kiss",
    "pls",
    "starstruck",
    "party",
    "vibing",
    "cool",
    "calm",
    "sleepy",
    "surprised",
    "confused",
    "side-eye",
    "nervous",
    "angry",
    "sad",
    "sobbing",
    "dizzy",
    "dead",
    "melt",
    "ghost",
    "streamer",
    "script",
    "updating",
]

BADGES = [
    ("badge-circle-blue", "badge-circle"),
    ("badge-squircle-blue", "badge-squircle"),
    ("badge-star-blue", "badge-star"),
]

APP_RAW_FACES = {"look", "confused", "happy", "blink", "wink", "surprised", "love"}

# Desktop rig coordinates:
# head anchor = (558.67, 469.70), rig bottom anchor = (558.67, 609.38)
ORB_CX = 558.67
ORB_CY = 469.70
ORB_R = 139.68
KAPPA = 0.5522847498

# Desktop eyes neutral center
EYE_REF_CX = 559.15
EYE_REF_CY = 458.56

# Android face placement (upper-left quadrant, tilted +25.2 deg like android-adaptive)
EYE_TARGET_CX = round(ORB_CX - 0.24 * ORB_R, 2)  # 525.15
EYE_TARGET_CY = round(ORB_CY - 0.22 * ORB_R, 2)  # 438.97
EYE_ROTATION = 25.2
EYE_SCALE = 96.0


def circle_path(cx, cy, r):
    k = round(r * KAPPA, 3)
    return {
        "c": True,
        "v": [
            [round(cx, 3), round(cy - r, 3)],
            [round(cx + r, 3), round(cy, 3)],
            [round(cx, 3), round(cy + r, 3)],
            [round(cx - r, 3), round(cy, 3)],
        ],
        "i": [[-k, 0], [0, -k], [k, 0], [0, k]],
        "o": [[k, 0], [0, k], [-k, 0], [0, -k]],
    }


def android_orb_gradient():
    # Signature Android radial blue gradient (#48B9F5 -> #2CA4E6 -> #0086C9)
    return {
        "ty": "gf",
        "o": {"a": 0, "k": 100},
        "r": 1,
        "bm": 0,
        "t": 2,
        "s": {"a": 0, "k": [round(ORB_CX - 38.0, 2), round(ORB_CY - 46.0, 2)]},
        "e": {"a": 0, "k": [round(ORB_CX + 158.0, 2), round(ORB_CY + 132.0, 2)]},
        "h": {"a": 0, "k": 0},
        "a": {"a": 0, "k": 0},
        "g": {
            "p": 3,
            "k": {
                "a": 0,
                "k": [
                    0.0, 0.2824, 0.7255, 0.9608,
                    0.55, 0.1725, 0.6431, 0.902,
                    1.0, 0.0, 0.5255, 0.7882,
                ],
            },
        },
        "nm": "Radial Gradient",
    }


def face_transform():
    return {
        "ty": "tr",
        "p": {"a": 0, "k": [EYE_TARGET_CX, EYE_TARGET_CY]},
        "a": {"a": 0, "k": [EYE_REF_CX, EYE_REF_CY]},
        "s": {"a": 0, "k": [EYE_SCALE, EYE_SCALE]},
        "r": {"a": 0, "k": EYE_ROTATION},
        "o": {"a": 0, "k": 100},
    }


def replace_bubble(it, is_badge=False):
    if is_badge:
        for child in it["it"]:
            if child.get("ty") == "sh":
                child["ks"] = {"a": 0, "k": circle_path(ORB_CX, ORB_CY, ORB_R)}
            elif child.get("ty") == "fl":
                child["c"] = {"a": 0, "k": [0.09, 0.129, 0.176, 1]}
        return

    sh = next((x for x in it["it"] if x.get("ty") == "sh"), None)
    tr = next((x for x in it["it"] if x.get("ty") == "tr"), None)
    if sh is not None and sh.get("ks", {}).get("a") == 1:
        # Animated morphing bubble (e.g. melt): keep morph keyframes, apply Android radial gradient
        new_it = [sh, android_orb_gradient()]
        if tr is not None:
            new_it.append(tr)
        it["it"] = new_it
        return

    new_it = [
        {
            "ty": "sh",
            "d": 1,
            "ks": {"a": 0, "k": circle_path(ORB_CX, ORB_CY, ORB_R)},
            "nm": "Path",
        },
        android_orb_gradient(),
    ]
    if tr is not None:
        new_it.append(tr)
    it["it"] = new_it


def transform_group(items, is_badge=False, name=""):
    for it in items or []:
        if it.get("ty") != "gr":
            continue
        nm = it.get("nm")
        if nm == "front":
            # Wrap all face elements (eyes + glasses/blush/tears/spirals/crosses/sparkles/band/code)
            # into one transformed group so they tilt & sit in the upper-left quadrant together.
            # Keep bubble, tdot* (typing dots), and tr outside.
            face_items = []
            other_items = []
            front_tr = None
            for child in it["it"]:
                cty = child.get("ty")
                cnm = child.get("nm", "")
                if cty == "tr":
                    front_tr = child
                elif cnm == "bubble":
                    replace_bubble(child, is_badge=is_badge)
                    other_items.append(child)
                elif cnm.startswith("tdot"):
                    other_items.append(child)
                else:
                    face_items.append(child)
            new_front = []
            if face_items:
                new_front.append({
                    "ty": "gr",
                    "nm": "android_face",
                    "it": face_items + [face_transform()],
                })
            new_front.extend(other_items)
            if front_tr is not None:
                new_front.append(front_tr)
            it["it"] = new_front
        elif nm == "bubble":
            replace_bubble(it, is_badge=is_badge)
        elif nm == "eyes" and is_badge:
            tr = next((x for x in it["it"] if x.get("ty") == "tr"), None)
            if tr is not None:
                tr["a"] = {"a": 0, "k": [EYE_REF_CX, EYE_REF_CY]}
                tr["p"] = {"a": 0, "k": [EYE_TARGET_CX, EYE_TARGET_CY]}
                tr["r"] = {"a": 0, "k": EYE_ROTATION}
                tr["s"] = {"a": 0, "k": [EYE_SCALE, EYE_SCALE]}
        else:
            transform_group(it.get("it"), is_badge=is_badge, name=name)


def find_source(kind, name):
    live_dir = LIVE_STICKER_DIR if kind == "sticker" else LIVE_EMOJI_DIR
    matches = glob.glob(os.path.join(live_dir, f"*-{name}.tgs"))
    if matches:
        return matches[0]
    fallback_dir = DESKTOP_STICKER_DIR if kind == "sticker" else DESKTOP_EMOJI_DIR
    return os.path.join(fallback_dir, f"tele-{name}.tgs")


def port_animation(src_path, is_badge=False, name=""):
    with gzip.open(src_path, "rb") as f:
        data = json.load(f)
    data = copy.deepcopy(data)
    for layer in data.get("layers", []):
        transform_group(layer.get("shapes"), is_badge=is_badge, name=name)
    return data


def save_tgs(data, dst_path):
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    raw = json.dumps(data, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    with gzip.open(dst_path, "wb", compresslevel=9) as f:
        f.write(raw)
    size = os.path.getsize(dst_path)
    if size > 64 * 1024:
        raise ValueError(f"{dst_path} exceeds Telegram 64KB limit ({size} bytes)")
    return size


def save_json(data, dst_path):
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    raw = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    with open(dst_path, "w", encoding="utf-8") as f:
        f.write(raw)


def write_zip(src_dir, dst_zip):
    os.makedirs(os.path.dirname(dst_zip), exist_ok=True)
    with zipfile.ZipFile(dst_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fn in sorted(os.listdir(src_dir)):
            if fn.endswith(".tgs"):
                zf.write(os.path.join(src_dir, fn), arcname=fn)


def main():
    print(f"Building android-sticker ({len(EMOTIONS) + len(BADGES)})...")
    for name in EMOTIONS:
        src = find_source("sticker", name)
        data = port_animation(src, is_badge=False, name=name)
        dst = os.path.join(ANDROID_STICKER_DIR, f"tele-android-{name}.tgs")
        sz = save_tgs(data, dst)
        if os.path.isdir(DIST_STICKER_DIR):
            save_tgs(data, os.path.join(DIST_STICKER_DIR, f"tele-android-{name}.tgs"))
        if name in APP_RAW_FACES and os.path.isdir(APP_RAW_DIR):
            save_json(data, os.path.join(APP_RAW_DIR, f"tele_mascot_{name}.json"))
        print(f"  sticker {name:14s} -> {sz:5d} B")

    for src_name, dst_name in BADGES:
        src = find_source("sticker", src_name)
        data = port_animation(src, is_badge=True, name=dst_name)
        dst = os.path.join(ANDROID_STICKER_DIR, f"tele-android-{dst_name}.tgs")
        sz = save_tgs(data, dst)
        if os.path.isdir(DIST_STICKER_DIR):
            save_tgs(data, os.path.join(DIST_STICKER_DIR, f"tele-android-{dst_name}.tgs"))
        print(f"  sticker {dst_name:14s} -> {sz:5d} B")

    print(f"Building android-emoji ({len(EMOTIONS)})...")
    for name in EMOTIONS:
        src = find_source("emoji", name)
        data = port_animation(src, is_badge=False, name=name)
        dst = os.path.join(ANDROID_EMOJI_DIR, f"tele-android-{name}.tgs")
        sz = save_tgs(data, dst)
        if os.path.isdir(DIST_EMOJI_DIR):
            save_tgs(data, os.path.join(DIST_EMOJI_DIR, f"tele-android-{name}.tgs"))
        print(f"  emoji   {name:14s} -> {sz:5d} B")

    write_zip(ANDROID_STICKER_DIR, os.path.join(PACKS_DIR, "tele-android-stickers.zip"))
    write_zip(ANDROID_EMOJI_DIR, os.path.join(PACKS_DIR, "tele-android-animated-emoji.zip"))
    print("Done! Repackaged ZIPs in", PACKS_DIR)


if __name__ == "__main__":
    main()
