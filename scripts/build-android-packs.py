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
import math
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


def face_transform(name=""):
    if name == "melt":
        # Keep both eyes resting cleanly inside the melted puddle
        return {
            "ty": "tr",
            "p": {"a": 0, "k": [round(ORB_CX - 0.16 * ORB_R, 2), round(ORB_CY - 0.10 * ORB_R, 2)]},
            "a": {"a": 0, "k": [EYE_REF_CX, EYE_REF_CY]},
            "s": {"a": 0, "k": [EYE_SCALE, EYE_SCALE]},
            "r": {"a": 0, "k": 14.0},
            "o": {"a": 0, "k": 100},
        }
    return {
        "ty": "tr",
        "p": {"a": 0, "k": [EYE_TARGET_CX, EYE_TARGET_CY]},
        "a": {"a": 0, "k": [EYE_REF_CX, EYE_REF_CY]},
        "s": {"a": 0, "k": [EYE_SCALE, EYE_SCALE]},
        "r": {"a": 0, "k": EYE_ROTATION},
        "o": {"a": 0, "k": 100},
    }


def make_circle_sample_from_shape(shape_val):
    """Map an N-vertex closed shape (desktop bubble) onto a clean N-vertex circle
    around (ORB_CX, ORB_CY, ORB_R) with smooth circular tangents."""
    verts = shape_val["v"]
    n = len(verts)
    angles = [math.atan2(y - ORB_CY, x - ORB_CX) for x, y in verts]
    # Keep monotonic angle progression around the circle without tail kinks
    # Compute smooth chord-angle tangents for each vertex on the circle
    c_v = []
    c_i = []
    c_o = []
    for idx in range(n):
        th = angles[idx]
        th_prev = angles[(idx - 1) % n]
        th_next = angles[(idx + 1) % n]
        # Signed angular step (handles wrap-around)
        d_prev = (th - th_prev + math.pi) % (2 * math.pi) - math.pi
        d_next = (th_next - th + math.pi) % (2 * math.pi) - math.pi
        # Clamp tiny or reversed steps (tail vertices) so tangents stay smooth
        d_prev = max(0.02, min(abs(d_prev), 1.2)) * (1 if d_prev >= 0 else -1)
        d_next = max(0.02, min(abs(d_next), 1.2)) * (1 if d_next >= 0 else -1)
        px = ORB_CX + ORB_R * math.cos(th)
        py = ORB_CY + ORB_R * math.sin(th)
        tx = -math.sin(th)
        ty = math.cos(th)
        li = ORB_R * (4.0 / 3.0) * math.tan(d_prev / 4.0)
        lo = ORB_R * (4.0 / 3.0) * math.tan(d_next / 4.0)
        c_v.append([round(px, 2), round(py, 2)])
        c_i.append([round(-tx * li, 2), round(-ty * li, 2)])
        c_o.append([round(tx * lo, 2), round(ty * lo, 2)])
    return {"c": True, "v": c_v, "i": c_i, "o": c_o}


def blend_shape(circle_sh, orig_sh, factor):
    """Blend between clean circle (factor=0) and melted puddle (factor=1)."""
    def lerp_pts(a, b):
        return [
            [round(pa[0] + (pb[0] - pa[0]) * factor, 2),
             round(pa[1] + (pb[1] - pa[1]) * factor, 2)]
            for pa, pb in zip(a, b)
        ]
    return {
        "c": True,
        "v": lerp_pts(circle_sh["v"], orig_sh["v"]),
        "i": lerp_pts(circle_sh["i"], orig_sh["i"]),
        "o": lerp_pts(circle_sh["o"], orig_sh["o"]),
    }


def fix_melt_bubble_keyframes(sh):
    """Remove the desktop speech-bubble tail from melt's intact orb frames while
    preserving the smooth puddle melt animation."""
    kfs = sh["ks"]["k"]
    kf0 = kfs[0]["s"][0]
    circle_ref = make_circle_sample_from_shape(kf0)

    def top_y(val):
        return min(p[1] for p in val["v"])

    y_intact = top_y(kf0)
    y_melted = max(top_y(kf["s"][0]) for kf in kfs if "s" in kf)
    span = max(1.0, y_melted - y_intact)

    def melt_factor(val):
        # 0.0 when intact orb -> 1.0 when melted into puddle
        raw = max(0.0, min(1.0, (top_y(val) - y_intact) / span))
        # Smooth ease so tail disappears completely while orb is round
        return raw * raw * (3.0 - 2.0 * raw)

    for kf in kfs:
        if "s" in kf and kf["s"]:
            orig = kf["s"][0]
            kf["s"][0] = blend_shape(circle_ref, orig, melt_factor(orig))
        if "e" in kf and kf["e"]:
            orig = kf["e"][0]
            kf["e"][0] = blend_shape(circle_ref, orig, melt_factor(orig))


def make_notepad_group():
    """Cute notebook placed to the left of the mascot where the pencil writes."""
    # Writing range in desktop coords: x=[548, 631], y=[523, 553].
    # We place the notepad in that same local frame (before notes_pad shift)
    # so the pencil writes neatly inside the page!
    pad_cx, pad_cy = 590.0, 526.0
    pad_w, pad_h = 114.0, 134.0
    header_h = 24.0
    return {
        "ty": "gr",
        "nm": "notepad",
        "it": [
            # Subtle ruled lines on page
            {
                "ty": "gr",
                "nm": "lines",
                "it": [
                    {
                        "ty": "rc",
                        "d": 1,
                        "s": {"a": 0, "k": [78, 4]},
                        "p": {"a": 0, "k": [pad_cx, pad_cy - 18]},
                        "r": {"a": 0, "k": 2},
                        "nm": "l1",
                    },
                    {
                        "ty": "rc",
                        "d": 1,
                        "s": {"a": 0, "k": [64, 4]},
                        "p": {"a": 0, "k": [pad_cx - 7, pad_cy - 2]},
                        "r": {"a": 0, "k": 2},
                        "nm": "l2",
                    },
                    {
                        "ty": "rc",
                        "d": 1,
                        "s": {"a": 0, "k": [72, 4]},
                        "p": {"a": 0, "k": [pad_cx - 3, pad_cy + 36]},
                        "r": {"a": 0, "k": 2},
                        "nm": "l3",
                    },
                    {
                        "ty": "fl",
                        "c": {"a": 0, "k": [0.78, 0.85, 0.92, 1]},
                        "o": {"a": 0, "k": 100},
                        "r": 1,
                        "nm": "Fill",
                    },
                    {
                        "ty": "tr",
                        "p": {"a": 0, "k": [0, 0]},
                        "a": {"a": 0, "k": [0, 0]},
                        "s": {"a": 0, "k": [100, 100]},
                        "r": {"a": 0, "k": 0},
                        "o": {"a": 0, "k": 100},
                    },
                ],
            },
            # Top binding bar
            {
                "ty": "gr",
                "nm": "header",
                "it": [
                    {
                        "ty": "rc",
                        "d": 1,
                        "s": {"a": 0, "k": [pad_w, header_h]},
                        "p": {"a": 0, "k": [pad_cx, pad_cy - pad_h / 2 + header_h / 2]},
                        "r": {"a": 0, "k": 10},
                        "nm": "bar",
                    },
                    {
                        "ty": "fl",
                        "c": {"a": 0, "k": [0.14, 0.56, 0.86, 1]},
                        "o": {"a": 0, "k": 100},
                        "r": 1,
                        "nm": "Fill",
                    },
                    {
                        "ty": "tr",
                        "p": {"a": 0, "k": [0, 0]},
                        "a": {"a": 0, "k": [0, 0]},
                        "s": {"a": 0, "k": [100, 100]},
                        "r": {"a": 0, "k": 0},
                        "o": {"a": 0, "k": 100},
                    },
                ],
            },
            # Page body
            {
                "ty": "gr",
                "nm": "page",
                "it": [
                    {
                        "ty": "rc",
                        "d": 1,
                        "s": {"a": 0, "k": [pad_w, pad_h]},
                        "p": {"a": 0, "k": [pad_cx, pad_cy]},
                        "r": {"a": 0, "k": 14},
                        "nm": "bg",
                    },
                    {
                        "ty": "fl",
                        "c": {"a": 0, "k": [0.95, 0.97, 1.0, 1]},
                        "o": {"a": 0, "k": 100},
                        "r": 1,
                        "nm": "Fill",
                    },
                    {
                        "ty": "st",
                        "c": {"a": 0, "k": [0.14, 0.56, 0.86, 1]},
                        "o": {"a": 0, "k": 55},
                        "w": {"a": 0, "k": 4},
                        "lc": 2,
                        "lj": 2,
                        "nm": "Stroke",
                    },
                    {
                        "ty": "tr",
                        "p": {"a": 0, "k": [0, 0]},
                        "a": {"a": 0, "k": [0, 0]},
                        "s": {"a": 0, "k": [100, 100]},
                        "r": {"a": 0, "k": 0},
                        "o": {"a": 0, "k": 100},
                    },
                ],
            },
            {
                "ty": "tr",
                "p": {"a": 0, "k": [0, 0]},
                "a": {"a": 0, "k": [0, 0]},
                "s": {"a": 0, "k": [100, 100]},
                "r": {"a": 0, "k": 0},
                "o": {"a": 0, "k": 100},
            },
        ],
    }


def fix_notes_layout(layer):
    """Move mascot slightly right and place a notepad to its left where the
    pencil writes with dark-blue ink."""
    shapes = layer.get("shapes", [])
    writing_items = []
    other_items = []
    for g in shapes:
        nm = g.get("nm", "")
        if nm in ("writing", "fx ink"):
            if nm == "fx ink":
                # Recolor ink to dark navy so it pops on the light notepad page
                for child in g.get("it", []):
                    if child.get("ty") == "st":
                        child["c"] = {"a": 0, "k": [0.11, 0.25, 0.42, 1]}
            writing_items.append(g)
        else:
            other_items.append(g)

    # Shift mascot rig slightly right (+68) so notepad & pencil don't cover the left eye
    shifted_rig = {
        "ty": "gr",
        "nm": "notes_rig_shift",
        "it": other_items + [
            {
                "ty": "tr",
                "p": {"a": 0, "k": [68, 0]},
                "a": {"a": 0, "k": [0, 0]},
                "s": {"a": 0, "k": [90, 90]},
                "r": {"a": 0, "k": 0},
                "o": {"a": 0, "k": 100},
            }
        ],
    }

    # Place notepad + pencil + ink on the left side, slightly tilted (-7 deg)
    notepad_group = {
        "ty": "gr",
        "nm": "notes_left_pad",
        "it": writing_items + [
            make_notepad_group(),
            {
                "ty": "tr",
                "p": {"a": 0, "k": [416, 504]},
                "a": {"a": 0, "k": [590, 526]},
                "s": {"a": 0, "k": [94, 94]},
                "r": {"a": 0, "k": -7},
                "o": {"a": 0, "k": 100},
            },
        ],
    }
    layer["shapes"] = [notepad_group, shifted_rig]


def fix_updating_arrows(items):
    """Center the rotating arrows around the Android orb and give an even circular gap."""
    for it in items or []:
        if it.get("ty") != "gr":
            continue
        if it.get("nm") == "arrows":
            tr = next((x for x in it.get("it", []) if x.get("ty") == "tr"), None)
            if tr is not None:
                tr["p"] = {"a": 0, "k": [ORB_CX, ORB_CY]}
                tr["s"] = {"a": 0, "k": [110, 110]}
        else:
            fix_updating_arrows(it.get("it"))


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
        # Animated morphing bubble (melt): strip tail from intact orb frames, keep puddle melt
        fix_melt_bubble_keyframes(sh)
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
                    "it": face_items + [face_transform(name)],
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
        if name == "updating":
            fix_updating_arrows(layer.get("shapes"))
        elif name == "notes":
            fix_notes_layout(layer)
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
