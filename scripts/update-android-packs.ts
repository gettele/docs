#!/usr/bin/env bun
/**
 * Update the Android animated emoji (teleAndroidBubble) and sticker
 * (teleAndroidBubbleStickers) packs on Telegram via @mtcute/node.
 *
 * Auth: reuses ~/.tele-packs.session (or MTCUTE_SESSION / --session-file),
 * or logs in interactively via QR code on first run.
 *
 * Usage:
 *   bun scripts/update-android-packs.ts
 *   bun scripts/update-android-packs.ts --only emoji
 *   bun scripts/update-android-packs.ts --only sticker
 *   bun scripts/update-android-packs.ts --dry-run
 */

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MemoryStorage, TelegramClient } from '@mtcute/node'
import QRCode from 'qrcode'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const EMOJI_ROOT = resolve(SCRIPT_DIR, '../public/brand/emoji')

const FACES: Array<[string, string]> = [
  // Original 13 (keep indices 0..12 stable so existing custom emoji IDs stay matched)
  ['look', '👀'],
  ['blink', '🙂'],
  ['wink', '😉'],
  ['happy', '😄'],
  ['sleepy', '😴'],
  ['surprised', '😮'],
  ['calm', '😌'],
  ['thinking', '🤔'],
  ['typing', '💬'],
  ['love', '🥰'],
  ['nod', '👍'],
  ['shake', '🙅'],
  ['confused', '😕'],
  // 21 new emotions ported from teleAppBubbleStickers
  ['laughing', '😂'],
  ['notes', '📝'],
  ['blush', '😳'],
  ['kiss', '😘'],
  ['pls', '🥺'],
  ['starstruck', '🤩'],
  ['party', '🥳'],
  ['vibing', '🎧'],
  ['cool', '😎'],
  ['side-eye', '😒'],
  ['nervous', '😅'],
  ['angry', '😠'],
  ['sad', '😢'],
  ['sobbing', '😭'],
  ['dizzy', '😵‍💫'],
  ['dead', '💀'],
  ['melt', '🫠'],
  ['ghost', '👻'],
  ['streamer', '🫣'],
  ['script', '💻'],
  ['updating', '🔄'],
]

const BADGES: Array<[string, string]> = [
  ['badge-circle', '🔵'],
  ['badge-squircle', '🟦'],
  ['badge-star', '⭐'],
]

const PACKS = {
  emoji: {
    shortName: 'teleAndroidBubble',
    dir: join(EMOJI_ROOT, 'android-emoji'),
    items: FACES,
  },
  sticker: {
    shortName: 'teleAndroidBubbleStickers',
    dir: join(EMOJI_ROOT, 'android-sticker'),
    items: [...FACES, ...BADGES],
  },
} as const

type PackKey = keyof typeof PACKS

function parseArgs(argv: string[]) {
  let only: 'both' | PackKey = 'both'
  let dryRun = false
  let fromIndex = 1
  let sessionFile: string | undefined
  let qrOut: string | undefined
  let storage = join(homedir(), '.tele-packs.session')

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') dryRun = true
    else if (a === '--only') only = argv[++i] as typeof only
    else if (a === '--from') fromIndex = Math.max(1, Number(argv[++i]) || 1)
    else if (a === '--session-file') sessionFile = argv[++i]
    else if (a === '--qr-out') qrOut = argv[++i]
    else if (a === '--storage') storage = argv[++i]
  }
  return { only, dryRun, fromIndex, sessionFile, qrOut, storage }
}

async function updatePack(tg: TelegramClient | null, key: PackKey, dryRun: boolean, fromIndex: number) {
  const spec = PACKS[key]
  const files = spec.items.map(([name, fallbackEmoji]) => {
    const file = join(spec.dir, `tele-android-${name}.tgs`)
    if (!existsSync(file)) throw new Error(`Missing TGS file: ${file}`)
    return { name, file, fallbackEmoji }
  })

  console.log(`\n=== Updating ${key} pack: ${spec.shortName} (${files.length} items, from #${fromIndex}) ===`)
  if (dryRun || !tg) {
    files.forEach((f, idx) => {
      if (idx + 1 < fromIndex) return
      console.log(`  [${String(idx + 1).padStart(2, '0')}] tele-android-${f.name}.tgs (${statSync(f.file).size} B) emoji=${f.fallbackEmoji}`)
    })
    return
  }

  const set = await tg.getStickerSet(spec.shortName)
  const existing = set.stickers
  console.log(`  Found existing pack "${set.title}" with ${existing.length} items`)

  for (let idx = fromIndex - 1; idx < files.length; idx++) {
    const { name, file, fallbackEmoji } = files[idx]
    const data = new Uint8Array(readFileSync(file))
    const uploaded = await tg.uploadFile({
      file: data,
      fileName: `tele-android-${name}.tgs`,
      fileMime: 'application/x-tgsticker',
    })
    if (idx < existing.length) {
      const old = existing[idx]
      const emoji = fallbackEmoji
      await tg.replaceStickerInSet(old.sticker.fileId, {
        file: uploaded,
        emojis: emoji,
      })
      console.log(`  [${String(idx + 1).padStart(2, '0')}/${files.length}] replaced tele-android-${name}.tgs (emoji=${emoji})`)
    } else {
      await tg.addStickerToSet(spec.shortName, {
        file: uploaded,
        emojis: fallbackEmoji,
      })
      console.log(`  [${String(idx + 1).padStart(2, '0')}/${files.length}] added tele-android-${name}.tgs (emoji=${fallbackEmoji})`)
    }
  }
}

async function main() {
  const { only, dryRun, fromIndex, sessionFile, qrOut, storage } = parseArgs(process.argv.slice(2))
  const keys: PackKey[] = only === 'both' ? ['emoji', 'sticker'] : [only]

  if (dryRun) {
    for (const k of keys) await updatePack(null, k, true, fromIndex)
    return
  }

  const apiId = Number(process.env.TG_API_ID || 4)
  const apiHash = process.env.TG_API_HASH || '014b35b6184100b085b0d0572f9b5103'
  const sessionStr = sessionFile
    ? readFileSync(sessionFile, 'utf8').trim()
    : (process.env.MTCUTE_SESSION || process.env.TG_SESSION || (existsSync(storage) ? readFileSync(storage, 'utf8') : '')).trim()

  const tg = new TelegramClient({
    apiId,
    apiHash,
    storage: new MemoryStorage(),
  })

  if (sessionStr) {
    await tg.importSession(sessionStr, true)
  }

  const me = await tg.start({
    qrCodeHandler: async (url, expires) => {
      console.log(`\nScan this QR code in Telegram (Settings → Devices → Link Desktop Device), expires at ${expires.toLocaleTimeString()}:\n`)
      const ascii = await QRCode.toString(url, { type: 'terminal', small: true })
      console.log(ascii)
      if (qrOut) {
        await QRCode.toFile(qrOut, url, { width: 400, margin: 2 })
        console.log(`QR_PNG_READY:${qrOut}`)
      }
    },
    password: async () => {
      const pw = process.env.TG_2FA_PASSWORD?.trim()
      if (pw) return pw
      throw new Error('2FA password required: set TG_2FA_PASSWORD env var')
    },
  })

  if (!sessionStr) {
    const exported = await tg.exportSession()
    writeFileSync(storage, exported + '\n', { mode: 0o600 })
    console.log(`Saved session to ${storage}`)
  }

  console.log(`Signed in as @${me.username ?? me.id}`)
  for (const k of keys) {
    await updatePack(tg, k, false, fromIndex)
  }
  await tg.destroy()
  console.log('\nDone.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
