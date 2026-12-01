import androidData from './android-data.json'
import type { Chat } from './chats'
import { escape, toPlain } from './markup'

const latest = androidData.latest
const apk = androidData.download
const total = androidData.features.length

const at = (start: string) => {
  let t = Date.parse(start)
  return () => new Date((t += 37_000)).toISOString()
}

const tele = at('2026-11-30T12:00:00Z')
const start = at('2026-11-30T12:20:00Z')
const safe = at('2026-11-30T13:05:00Z')
const scripts = at('2026-11-30T14:30:00Z')

const transcript = [
  `Loaded digest sha256:${apk.sha256 || '<sha256>'} for file://${apk.name}`,
  'Loaded 1 attestation from GitHub API',
  '',
  'The following policy criteria will be enforced:',
  '- Predicate type must match:................ https://slsa.dev/provenance/v1',
  '- Source Repository Owner URI must match:... https://github.com/gettele',
  '- Source Repository URI must match:......... https://github.com/gettele/android',
  '- Subject Alternative Name must match regex: (?i)^https://github.com/gettele/android/',
  '- OIDC Issuer must match:................... https://token.actions.githubusercontent.com',
  '',
  '✓ Verification succeeded!',
]

const mb = (bytes: number) => `${Math.round(bytes / 1e6)} MB`
const emoji = (alt: string, id: string) => `![${alt}](tg://emoji?id=${id})`

const icons = {
  bubbles: '5260535596941582167',
  pin: '5258461531464539536',
  star: '5258185631355378853',
  badge: '5357069174512303778',
  gear: '5258096772776991776',
  user: '5258011929993026890',
  archive: '5258389041006518073',
  gallery: '5257974976094412956',
  console: '5258423306255604960',
  refresh: '5258132936401624790',
  lock: '5258476306152038031',
  check: '5260416304224936047',
  download: '6037157012242960559',
}

export const androidBuild = latest.tag.replace(/^v[\d.]+-tele\./, '')
export const androidUpstream = latest.tag.replace(/-tele\.\d+$/, '').replace(/^v/, '')
export const androidTag = latest.tag
export const androidApk = apk

function findFeatureId(keyword: string): number | null {
  const k = keyword.toLowerCase()
  const hit = androidData.features.find((f) => f.name.toLowerCase().includes(k))
  return hit ? hit.id : null
}

const featMaterial = findFeatureId('material theme')
const featTabs = findFeatureId('customize the bottom tabs')
const featGhost = findFeatureId('ghost mode')
const featDeleted = findFeatureId('keep deleted')
const featShots = findFeatureId('shot')
const featUpdater = findFeatureId('update')

export const androidChats: Chat[] = [
  {
    id: 'tele',
    title: 'tele for android',
    subtitle: 'channel',
    avatar: { src: '/android/icon.png' },
    pinned: true,
    verified: true,
    channel: true,
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: tele(),
        text: `# ${emoji('💬', icons.bubbles)} tele for android\n**telegram android with a few hundred extra things on top**\n\n- same account, same chats, same folders. nothing to move over\n- installs side-by-side next to official telegram (\`org.telegram.messenger.tele\`)\n- built from telegram android's own code on every release\n- free and open source [on github](https://github.com/gettele/android)\n- not made by telegram, and not affiliated with it`,
        buttons: [
          [
            { text: 'download apk', href: '/android/download', icon: icons.download },
            { text: 'where to start', href: '/android/start', icon: icons.pin },
          ],
        ],
      },
      {
        id: 2,
        date: tele(),
        text: 'everything we add lives in one place: **settings → tele**, grouped into pages and searchable right from telegram’s main settings search',
      },
      {
        id: 3,
        date: tele(),
        text: `## how it works\nevery time telegram puts out a new android release, we replay our patch queue on top of that exact code and publish a fresh universal apk. currently on **telegram ${androidUpstream}** (tele ${androidBuild})`,
      },
      {
        id: 4,
        date: tele(),
        text: `## can i keep my telegram?\nyes. tele uses its own package id so it never touches your official telegram, and most extras stay off until you turn them on. there are [${total} of them](/android/features) so far`,
      },
      {
        id: 5,
        date: tele(),
        text: `## ${emoji('🔒', icons.lock)} is the apk really ours?\nanyone can build an apk and call it tele. [here's how to verify yours](/android/safe) with github attestations, it takes a minute`,
      },
    ],
  },
  {
    id: 'start',
    title: 'where to start',
    subtitle: 'channel',
    avatar: { icon: icons.pin, color: 'orange' },
    channel: true,
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: start(),
        text: `# ${emoji('📌', icons.pin)} where to start\nsix things people turn on first on android. tap a name to see it in [features](/android/features)`,
      },
      ...[
        [
          featMaterial,
          icons.gallery,
          '🎨',
          'material you themes',
          'material 3 colors across the whole app on android 12+, from your wallpaper palette, a picked color or any photo — plus **amoled black** and native stock theme color generator',
        ],
        [
          featTabs,
          icons.star,
          '✨',
          'customizable bottom bar',
          'up to 6 tabs in any order: folders, archive, tele settings, saved messages, any chat with its avatar, or mini apps — with an interactive drag-and-drop editor',
        ],
        [
          featGhost,
          icons.user,
          '👤',
          'ghost mode',
          'read messages without the other person seeing it. same for typing, being online and watching stories, **for every chat or only some**',
        ],
        [
          featDeleted,
          icons.archive,
          '📂',
          'deleted messages stay',
          'when someone deletes a message, you still see it, marked as deleted, along with edit history — even after a restart',
        ],
        [
          featShots,
          icons.console,
          '🖼',
          'shots & docked media',
          'turn messages into clean 1x–4x images with or without chat wallpaper, and attach media above the composer with per-chat drafts',
        ],
        [
          featUpdater,
          icons.refresh,
          '🔄',
          'updates itself',
          'checks github releases every 3 hours, verifies the **sha256** digest before installing, and shows what’s new in a local tele chat',
        ],
      ].map(([id, icon, alt, name, text], i) => ({
        id: i + 2,
        date: start(),
        text: `### ${emoji(String(alt), String(icon))} [${name}](${id ? `/android/features/${id}` : '/android/features'})\n${text}`,
      })),
      {
        id: 8,
        date: start(),
        text: `that's 6 out of ${total}. the rest are in [features](/android/features), and you can search them. try #interface or #privacy`,
      },
    ],
  },
  {
    id: 'features',
    title: 'features',
    subtitle: `${total} features`,
    avatar: { icon: icons.star, color: 'green' },
    channel: true,
    pinnedMessage: {
      text: `every post is one thing tele for android adds, ${total} so far. tap a #hashtag to filter by page`,
    },
    openAt: 'top',
    pills: 'day',
    messages: androidData.features.map((f) => {
      const meta = [f.where, f.default].filter(Boolean).map(escape).join(' · ')
      const patchPart = f.patch && f.patchNumber ? ` · [patch ${f.patchNumber}](${f.patch})` : ''
      return {
        id: f.id,
        date: latest.date,
        text: `### ${escape(f.name)}\n${escape(f.text)}\n\n${meta}\n#${f.tag}${patchPart}`,
      }
    }),
  },
  {
    id: 'safe',
    title: 'is it safe?',
    subtitle: 'a conversation',
    author: 'tele',
    avatar: { icon: icons.badge, color: 'cyan' },
    openAt: 'top',
    pills: 'day',
    messages: [
      { id: 1, date: safe(), out: true, text: 'how do i know the apk i downloaded is really yours?' },
      {
        id: 2,
        date: safe(),
        text: 'fair question. anyone can compile an apk and call it tele, so here is how to check that yours was built **by github, from our public code**, and not modified by anyone',
      },
      {
        id: 3,
        date: safe(),
        text: 'every time we release, github writes a signed **provenance receipt**: which apk came out, which commit it was built from and which workflow built it. android itself also refuses an update signed with a different key',
      },
      { id: 4, date: safe(), out: true, text: 'ok, how do i check the apk?' },
      {
        id: 5,
        date: safe(),
        text: `## three steps\n1. install the github cli from [cli.github.com](https://cli.github.com) and log in once with \`gh auth login\`\n2. open a terminal in the folder with your apk\n3. run this:\n\`\`\`bash\ngh attestation verify ${apk.name} --repo gettele/android\n\`\`\``,
      },
      { id: 6, date: safe(), text: `you'll see something like this:\n\`\`\`\n${transcript.join('\n')}\n\`\`\`` },
      { id: 7, date: safe(), reply: { to: 6, quote: transcript[0] }, text: "your apk's sha256 fingerprint, calculated locally" },
      { id: 8, date: safe(), reply: { to: 6, quote: transcript[1] }, text: 'github has a signed receipt for this exact file' },
      { id: 9, date: safe(), reply: { to: 6, quote: transcript[6] }, text: 'built directly from gettele/android, not a third-party copy' },
      { id: 10, date: safe(), reply: { to: 6, quote: transcript[10] }, text: `${emoji('✅', icons.check)} this is the line you want` },
      { id: 11, date: safe(), out: true, text: 'and if it fails?' },
      {
        id: 12,
        date: safe(),
        text: "then **don't install it**, and [tell us](https://github.com/gettele/android/issues) where you got it",
      },
    ],
  },
  {
    id: 'scripts',
    title: 'scripts',
    subtitle: 'quickjs engine',
    avatar: { icon: icons.gear, color: 'red' },
    channel: true,
    pinnedMessage: { to: 1, text: 'settings → tele → scripts · runs locally in quickjs' },
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: scripts(),
        text: `# ${emoji('⚙', icons.gear)} scripts on android\nsmall javascript programs that run right inside tele for android using an embedded quickjs engine:\n- react to incoming and outgoing messages\n- rewrite text before it is sent\n- add custom commands and automations\n- explicit per-script permissions, scoped per account`,
      },
      {
        id: 2,
        date: scripts(),
        text: '> every script declares its grants up front, and importing or editing a script revokes previous approvals until you confirm again',
      },
      {
        id: 3,
        date: scripts(),
        text: '## docs & examples\nread the android scripting guide and example scripts on github, or check the shared tele scripting reference',
        buttons: [
          [{ text: 'android scripting docs', href: 'https://github.com/gettele/android/blob/main/docs/scripting.md', icon: icons.gear }],
          [{ text: 'desktop reference', href: '/scripting', icon: icons.console }],
        ],
      },
    ],
  },
  {
    id: 'download',
    title: 'download',
    subtitle: latest.tag,
    avatar: { icon: icons.download, color: 'blue' },
    channel: true,
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: latest.date,
        text: `# ${emoji('⬇️', icons.download)} tele ${androidBuild}\nbuilt on telegram android ${androidUpstream}\n\none universal apk for all cpu types (arm64, armeabi-v7a, x86_64)`,
        buttons: [
          [{ text: apk.size > 0 ? `download apk · ${mb(apk.size)}` : 'download apk', href: apk.url, icon: icons.download }],
        ],
      },
      {
        id: 2,
        date: latest.date,
        text: '### how to install\n1. tap **download apk** above\n2. open `' + apk.name + '` and allow your browser or file manager to install apps\n3. sign in — tele installs as `org.telegram.messenger.tele` next to official telegram\n\nrequires **android 6.0** or newer',
      },
      {
        id: 3,
        date: latest.date,
        text: '### notifications\nrelease builds receive **fcm push notifications** on phones with google play services. without play services, turn on **settings → notifications and sounds → keep-alive service** and set battery usage to unrestricted',
      },
      {
        id: 4,
        date: latest.date,
        text: '## updates & verification\ntele checks github releases every 3 hours, verifies the sha256 checksum, and installs with the system installer. want to verify the apk yourself? [check it here](/android/safe)',
      },
      {
        id: 5,
        date: latest.date,
        text: 'older releases and changelogs are [on github](https://github.com/gettele/android/releases)',
      },
    ],
  },
]

for (const chat of androidChats) for (const m of chat.messages) m.plain = toPlain(m.text ?? '')
