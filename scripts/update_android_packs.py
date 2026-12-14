#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["telethon>=1.36.0"]
# ///
"""Update the Android animated emoji (teleAndroidBubble) and sticker (teleAndroidBubbleStickers)
packs on Telegram in-place using stickers.replaceSticker, preserving pack URLs and emoji mappings.

Usage:
    TG_API_ID=... TG_API_HASH=... TG_SESSION=... uv run scripts/update_android_packs.py
    # or with a session file:
    TG_API_ID=... TG_API_HASH=... uv run scripts/update_android_packs.py --session-file /path/to/session.txt
    # dry run:
    uv run scripts/update_android_packs.py --dry-run
"""

from __future__ import annotations

import argparse
import asyncio
import os
import sys
from pathlib import Path

from telethon import TelegramClient
from telethon.sessions import StringSession
from telethon.tl import functions, types

ROOT = Path(__file__).resolve().parent.parent / "public" / "brand" / "emoji"

FACES: list[tuple[str, str]] = [
    ("look", "👀"),
    ("blink", "😌"),
    ("wink", "😉"),
    ("happy", "😄"),
    ("sleepy", "😴"),
    ("surprised", "😮"),
    ("calm", "🙂"),
    ("thinking", "🤔"),
    ("typing", "💬"),
    ("love", "😍"),
    ("nod", "👍"),
    ("shake", "🙅"),
    ("confused", "😕"),
]

BADGES: list[tuple[str, str]] = [
    ("badge-circle", "🔵"),
    ("badge-squircle", "🟦"),
    ("badge-star", "⭐"),
]

PACKS: dict[str, dict] = {
    "emoji": {
        "short_name": "teleAndroidBubble",
        "dir": ROOT / "android-emoji",
        "items": FACES,
    },
    "sticker": {
        "short_name": "teleAndroidBubbleStickers",
        "dir": ROOT / "android-sticker",
        "items": FACES + BADGES,
    },
}


def load_session(session_file: str | None) -> str:
    if session_file:
        return Path(session_file).read_text(encoding="utf-8").strip()
    env = os.environ.get("TG_SESSION", "").strip()
    if env:
        return env
    raise SystemExit("Missing TG_SESSION env var or --session-file")


async def upload_tgs_document(client: TelegramClient, path: Path) -> types.InputDocument:
    uploaded = await client.upload_file(path)
    media = await client(
        functions.messages.UploadMediaRequest(
            peer=types.InputPeerSelf(),
            media=types.InputMediaUploadedDocument(
                file=uploaded,
                mime_type="application/x-tgsticker",
                attributes=[types.DocumentAttributeFilename(path.name)],
            ),
        )
    )
    doc = media.document
    return types.InputDocument(
        id=doc.id,
        access_hash=doc.access_hash,
        file_reference=doc.file_reference,
    )


async def update_pack(client: TelegramClient, key: str, dry_run: bool) -> None:
    spec = PACKS[key]
    short_name: str = spec["short_name"]
    folder: Path = spec["dir"]
    items: list[tuple[str, str]] = spec["items"]

    files: list[tuple[Path, str]] = []
    for name, fallback_emoji in items:
        path = folder / f"tele-android-{name}.tgs"
        if not path.is_file():
            raise SystemExit(f"Missing TGS file: {path}")
        files.append((path, fallback_emoji))

    print(f"\n=== Updating {key} pack: {short_name} ({len(files)} items) ===")
    if dry_run:
        for idx, (path, emoji) in enumerate(files, 1):
            print(f"  [{idx:02d}] {path.name} ({path.stat().st_size} B) emoji={emoji}")
        return

    res = await client(
        functions.messages.GetStickerSetRequest(
            stickerset=types.InputStickerSetShortName(short_name=short_name),
            hash=0,
        )
    )
    existing_docs = list(res.documents)
    # Preserve existing emoji per document id if present
    doc_emoji: dict[int, str] = {}
    for pack in res.packs:
        for did in pack.documents:
            doc_emoji.setdefault(did, pack.emoticon)

    print(f"  Found existing pack '{res.set.title}' with {len(existing_docs)} items")

    for idx, (path, fallback_emoji) in enumerate(files):
        new_doc = await upload_tgs_document(client, path)
        if idx < len(existing_docs):
            old = existing_docs[idx]
            old_input = types.InputDocument(
                id=old.id,
                access_hash=old.access_hash,
                file_reference=old.file_reference,
            )
            emoji = doc_emoji.get(old.id, fallback_emoji)
            await client(
                functions.stickers.ReplaceStickerRequest(
                    sticker=old_input,
                    new_sticker=types.InputStickerSetItem(
                        document=new_doc,
                        emoji=emoji,
                    ),
                )
            )
            print(f"  [{idx + 1:02d}/{len(files)}] replaced {path.name} (emoji={emoji})")
        else:
            await client(
                functions.stickers.AddStickerToSetRequest(
                    stickerset=types.InputStickerSetShortName(short_name=short_name),
                    sticker=types.InputStickerSetItem(
                        document=new_doc,
                        emoji=fallback_emoji,
                    ),
                )
            )
            print(f"  [{idx + 1:02d}/{len(files)}] added {path.name} (emoji={fallback_emoji})")


async def main() -> None:
    parser = argparse.ArgumentParser(description="Update tele Android sticker & emoji packs in-place")
    parser.add_argument("--only", choices=("both", "emoji", "sticker"), default="both")
    parser.add_argument("--session-file", help="Path to a file containing a Telethon StringSession")
    parser.add_argument("--dry-run", action="store_true", help="List files without connecting to Telegram")
    args = parser.parse_args()

    keys = ["emoji", "sticker"] if args.only == "both" else [args.only]
    if args.dry_run:
        for k in keys:
            await update_pack(None, k, dry_run=True)  # type: ignore[arg-type]
        return

    api_id = int(os.environ.get("TG_API_ID", "0"))
    api_hash = os.environ.get("TG_API_HASH", "").strip()
    if not api_id or not api_hash:
        raise SystemExit("Missing TG_API_ID or TG_API_HASH env vars")
    session = load_session(args.session_file)

    async with TelegramClient(StringSession(session), api_id, api_hash) as client:
        me = await client.get_me()
        print(f"Signed in as @{me.username or me.id}")
        for k in keys:
            await update_pack(client, k, dry_run=False)
    print("\nDone.")


if __name__ == "__main__":
    asyncio.run(main())
