import data from './data.json'
import { escape, toPlain } from './markup'

export type Message = {
  id: number
  date: string
  text?: string
  out?: boolean
  photo?: { src: string; alt: string }
  reply?: { to: number; quote?: string }
  buttons?: { text: string; href: string; icon?: string; download?: boolean }[][]
  plain?: string
}

export type Chat = {
  id: string
  title: string
  subtitle: string
  avatar: { src?: string; icon?: string; color?: string; mascot?: boolean }
  author?: string
  pinnedMessage?: { to?: number; text: string }
  pinned?: boolean
  verified?: boolean
  channel?: boolean
  openAt: 'top' | 'bottom'
  pills: 'day' | 'release'
  messages: Message[]
}

const latest = data.releases.find((r) => r.tag === data.latest.tag)!
const total = data.features.length
const { windows, linux, macos } = data.downloads
const zip = windows

const at = (start: string) => {
  let t = Date.parse(start)
  return () => new Date((t += 37_000)).toISOString()
}

const tele = at('2026-10-10T12:00:00Z')
const start = at('2026-10-10T12:20:00Z')
const safe = at('2026-10-10T13:05:00Z')
const scripts = at('2026-10-10T14:30:00Z')

// releases up to tele 32 were attested in nitreojs/tele; github didn't move those attestations to gettele/desktop
const premove = Number(zip.tag.replace(/^v[\d.]+-tele\./, '')) <= 32
const verify = premove ? '--owner nitreojs --signer-repo nitreojs/tele' : '--repo gettele/desktop'
const policy = premove
  ? [
      '- Source Repository Owner URI must match:... https://github.com/nitreojs',
      '- Subject Alternative Name must match regex: (?i)^https://github.com/gettele/desktop/',
    ]
  : [
      '- Source Repository Owner URI must match:... https://github.com/gettele',
      '- Source Repository URI must match:......... https://github.com/gettele/desktop',
      '- Subject Alternative Name must match regex: (?i)^https://github.com/gettele/desktop/',
    ]

const transcript = [
  `Loaded digest sha256:${zip.sha256} for file://${zip.name}`,
  'Loaded 1 attestation from GitHub API',
  '',
  'The following policy criteria will be enforced:',
  '- Predicate type must match:................ https://slsa.dev/provenance/v1',
  ...policy,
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
  windows: '6298333093044422573',
  linux: '5850237475720532199',
  apple: '5303166548968483243',
}

const build = latest.tag.replace(/^v[\d.]+-tele\./, '')
const upstream = latest.tag.replace(/-tele\.\d+$/, '')
const button = (name: string, file: typeof windows) =>
  file.tag === latest.tag
    ? `${name} · ${mb(file.size)}`
    : `${name} · tele ${file.tag.replace(/^v[\d.]+-tele\./, '')} · ${mb(file.size)}`

export const chats: Chat[] = [
  {
    id: 'tele',
    title: 'tele',
    subtitle: 'channel',
    avatar: { mascot: true },
    pinned: true,
    verified: true,
    channel: true,
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: tele(),
        text: `# ${emoji('💬', icons.bubbles)} tele\n**telegram desktop with a few hundred extra things on top**\n\n- same account, same chats, same folders. nothing to move over\n- built from telegram's own code every time they release a new version\n- free, and the code is [on github](https://github.com/gettele/desktop)\n- not made by telegram, and not affiliated with it`,
        buttons: [
          [
            { text: 'download', href: '/download', icon: icons.download, download: true },
            { text: 'where to start', href: '/start', icon: icons.pin },
          ],
        ],
      },
      {
        id: 2,
        date: tele(),
        photo: { src: '/screenshot.png', alt: 'settings → tele' },
        text: 'everything we add lives in one place: **settings → tele**, right under language',
      },
      {
        id: 3,
        date: tele(),
        text: "## how it works\nevery time telegram puts out a new version of their desktop app, we take that exact code, add our changes and build tele again. so you're never stuck on an old telegram",
      },
      {
        id: 4,
        date: tele(),
        text: `## can i keep my telegram?\nyes. tele doesn't touch the telegram you already have, and most extras stay off until you turn them on. there are [${total} of them](/features) so far`,
      },
      {
        id: 5,
        date: tele(),
        text: `## ${emoji('🔒', icons.lock)} is the download really ours?\nanyone can upload a file and call it tele.exe. [here's how to check yours](/safe), it takes a minute`,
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
        text: `# ${emoji('📌', icons.pin)} where to start\nsix things people turn on first. click a name to see it in [features](/features)`,
      },
      ...[
        [32, icons.user, '👤', 'ghost mode', 'read messages without the other person seeing it. same for typing, being online and watching stories, **for every chat or only some**'],
        [19, icons.archive, '📂', 'deleted messages stay', 'when someone deletes a message, you still see it, marked as deleted. even after a restart if you want'],
        [197, icons.star, '⭐', 'gift studio', 'build any collectible gift from its real parts and save it as **a picture, a video or a sticker**'],
        [87, icons.gallery, '🖼', 'shots', 'turn a few messages into one picture, with the chat background or without it'],
        [195, icons.console, '💻', 'mtproto console', "for the curious: talk to telegram's servers directly with your own account and see exactly what comes back"],
        [6, icons.refresh, '🔄', 'updates itself', 'and checks that every update **really came from us** before installing it'],
      ].map(([n, icon, alt, name, text], i) => ({
        id: i + 2,
        date: start(),
        text: `### ${emoji(String(alt), String(icon))} [${name}](/features/${n})\n${text}`,
      })),
      {
        id: 8,
        date: start(),
        text: `that's 6 out of ${total}. the rest are in [features](/features), and you can search them. try #privacy`,
      },
    ],
  },
  {
    id: 'features',
    title: 'features',
    subtitle: `${total} posts`,
    avatar: { icon: icons.star, color: 'green' },
    channel: true,
    pinnedMessage: { text: `every post is one thing tele changes, ${total} so far. click a #hashtag to see a whole settings page` },
    openAt: 'bottom',
    pills: 'release',
    messages: data.features.map((f) => ({
      id: f.number,
      date: f.date,
      text: `${escape(f.text)}\n\n${escape(f.toggle.replace(/^tele → /, 'settings → tele → ').replace(/, /g, ' · ')).replace(
        /\b(with|see) (\d+)\b/g,
        (_, word, n) => `${word === 'with' ? 'follows' : 'see'} [${n}](/features/${n})`,
      )}\n#${f.tag} · [patch ${f.number}](${f.patch})`,
    })),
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
      { id: 1, date: safe(), out: true, text: 'how do i know the tele i downloaded is really yours?' },
      {
        id: 2,
        date: safe(),
        text: 'fair question. anyone can upload a file and call it tele.exe, so here is how to check that yours was made **by github, from our public code**, and not by one of us on a laptop or by someone else entirely',
      },
      {
        id: 3,
        date: safe(),
        text: 'every time we release, github writes a **receipt**: which file came out, which code it was built from and which build made it. github signs the receipt and keeps it public, so anyone can ask github “do you have a receipt for this exact file?”',
      },
      { id: 4, date: safe(), out: true, text: "how does it know it's the exact same file?" },
      {
        id: 5,
        date: safe(),
        text: 'by its **fingerprint** (programmers call it a hash): a short code calculated from every byte of the file. change one byte and you get a completely different fingerprint',
      },
      { id: 6, date: safe(), out: true, text: 'ok, how do i check' },
      {
        id: 7,
        date: safe(),
        text: `## three steps\n1. install the github cli from [cli.github.com](https://cli.github.com) and log in once with \`gh auth login\`\n2. open a terminal in the folder with your download\n3. run this, with your file's name:\n\`\`\`bash\ngh attestation verify ${zip.name} ${verify}\n\`\`\``,
      },
      { id: 8, date: safe(), text: `you'll see something like this:\n\`\`\`\n${transcript.join('\n')}\n\`\`\`` },
      { id: 9, date: safe(), reply: { to: 8, quote: transcript[0] }, text: 'your file’s fingerprint, calculated on your computer' },
      { id: 10, date: safe(), reply: { to: 8, quote: transcript[1] }, text: 'github has one receipt for exactly this fingerprint' },
      { id: 11, date: safe(), reply: { to: 8, quote: transcript[6] }, text: 'the receipt says the file was built from our code, not from a copy of it' },
      { id: 12, date: safe(), reply: { to: 8, quote: transcript[8] }, text: "and it was signed by github's build machines, not by a person" },
      { id: 13, date: safe(), reply: { to: 8, quote: transcript[10] }, text: `${emoji('✅', icons.check)} this is the line you want` },
      { id: 14, date: safe(), out: true, text: 'and if it says something else?' },
      {
        id: 15,
        date: safe(),
        text: "then **don't run it**, and [tell us](https://github.com/gettele/desktop/issues) where you got it",
      },
    ],
  },
  {
    id: 'scripts',
    title: 'scripts',
    subtitle: 'beta',
    avatar: { icon: icons.gear, color: 'red' },
    channel: true,
    pinnedMessage: { to: 1, text: 'since tele 20: settings → tele → scripts β' },
    openAt: 'top',
    pills: 'day',
    messages: [
      {
        id: 1,
        date: scripts(),
        text: `# ${emoji('⚙', icons.gear)} scripts\nsmall programs you write yourself that run inside tele. a script can:\n- answer messages for you\n- change what you send before it leaves\n- react to anything that happens in your account\n- add buttons, menus, panels and pages to tele's windows\n- use the web: fetch, websockets, workers, crypto and more`,
      },
      {
        id: 2,
        date: scripts(),
        text: "you'll need to know some javascript or typescript. this one turns every “ping” you send into “pong”:\n```ts\nexport default defineScript({\n  name: 'ping pong',\n  grants: ['interceptRpc(messages.sendMessage)'],\n  setup(tg) {\n    tg.interceptRpc('messages.sendMessage', ({ request }, next) => {\n      if (request.message === 'ping') request.message = 'pong'\n      return next()\n    })\n  },\n})\n```",
      },
      {
        id: 3,
        date: scripts(),
        text: '> every script lists what it needs, and tele asks you before it gets any of it',
      },
      {
        id: 4,
        date: scripts(),
        text: '## the full reference\nevery method, event and grant, with examples: [gettele.app/scripting](/scripting)\n\n[SKILL.md](/scripting/SKILL.md) is the version for ai agents: a short index that opens one section at a time. give it to your agent and it can write scripts for you',
        buttons: [[{ text: 'open the reference', href: '/scripting', icon: icons.gear }]],
      },
      {
        id: 5,
        date: scripts(),
        text: "## ready-made scripts\nthe [catalog](/scripting/catalog) has scripts you can install in one click: tele opens its install box with the link filled in, and the script stays off until you turn it on",
        buttons: [[{ text: 'open the catalog', href: '/scripting/catalog', icon: icons.gear }]],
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
        text: `# ${emoji('⬇️', icons.download)} tele ${build}\nbuilt on telegram desktop ${upstream}`,
        buttons: [
          [
            { text: button('windows', windows), href: windows.url, icon: icons.windows, download: true },
            { text: button('linux', linux), href: linux.url, icon: icons.linux, download: true },
            { text: button('macos', macos), href: macos.url, icon: icons.apple, download: true },
          ],
        ],
      },
      {
        id: 2,
        date: latest.date,
        text: `### ${emoji('🪟', icons.windows)} windows\nunpack the zip anywhere and run \`tele.exe\`. it keeps its data in the same folder and adds itself to the start menu`,
      },
      {
        id: 3,
        date: latest.date,
        text: `### ${emoji('🐧', icons.linux)} linux\nunpack it somewhere you can write to, like \`~/.local/opt/tele\`, and run \`./tele\`. your data goes to \`~/.local/share/tele\``,
      },
      {
        id: 4,
        date: latest.date,
        text: `### ${emoji('🍎', icons.apple)} macos\ndrag tele into applications. it isn't notarized, so run this once before opening it:\n\`\`\`bash\nxattr -dr com.apple.quarantine /Applications/tele.app\n\`\`\``,
      },
      {
        id: 5,
        date: latest.date,
        text: '## after that\ntele updates itself: it checks every 3 hours and asks you to restart when a new version is ready. not sure your download is really ours? [check it](/safe)',
      },
      { id: 6, date: latest.date, text: 'older versions are [on github](https://github.com/gettele/desktop/releases)' },
    ],
  },
]

for (const chat of chats) for (const m of chat.messages) m.plain = toPlain(m.text ?? '')

export const releaseName = (date: string) => {
  const r = data.releases.find((x) => x.date === date)
  return r ? `tele ${r.tag.replace(/^v[\d.]+-tele\./, '')}` : ''
}
