import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import type { AnimationItem, LottiePlayer } from 'lottie-web'
import { useLocation } from 'wouter-preact'
import { MoonIcon } from './icons'
import { Lockup, Mascot, Wordmark, bubble, backTransform, cheerProps, moods, type Mood } from './mascot'

const kit = '/brand'

const marks = [
  { name: 'mark-dark', bg: '#3CB0ED', note: 'on blue' },
  { name: 'mark-blue', bg: '#17212D', note: 'on dark' },
  { name: 'mark-white', bg: '#2FA1E3', note: 'on photos and colour' },
  { name: 'mark-mono-dark', bg: '#EEF2F6', note: 'one colour' },
  { name: 'mark-mono-blue', bg: '#FFFFFF', note: 'one colour' },
  { name: 'mark-mono-white', bg: '#17212D', note: 'one colour' },
]

const icons = [
  { name: 'icon-round', bg: 'var(--input)' },
  { name: 'icon-squircle', bg: 'var(--input)' },
  { name: 'icon-round-dark', bg: 'var(--input)' },
  { name: 'icon-squircle-dark', bg: 'var(--input)' },
  { name: 'avatar-blue', bg: 'var(--input)', round: true },
  { name: 'avatar-dark', bg: 'var(--input)', round: true },
]

const androidIcons = [
  { name: 'icon-android-round', bg: 'var(--input)' },
  { name: 'icon-android-squircle', bg: 'var(--input)' },
  { name: 'avatar-android', bg: 'var(--input)', round: true },
]

const lockups = [
  { name: 'lockup-dark', bg: '#EEF2F6' },
  { name: 'lockup-white', bg: '#17212D' },
  { name: 'lockup-blue', bg: '#17212D' },
]

const colours = [
  { name: 'blue', hex: '#2FA1E3', use: 'the tele blue: buttons, links, the mark on dark' },
  { name: 'blue-top', hex: '#3CB0ED', use: 'top of the brand gradient' },
  { name: 'blue-bottom', hex: '#2291D9', use: 'bottom of the brand gradient, links on light' },
  { name: 'ink', hex: '#17212D', use: 'the mark on blue, text on light' },
  { name: 'ink-back', hex: '#256D98', use: 'back bubble on blue (ink at 41%)' },
  { name: 'blue-back', hex: '#2A6486', use: 'back bubble on dark (blue at 45%)' },
  { name: 'night', hex: '#202C3A', use: 'top of the dark gradient' },
  { name: 'night-deep', hex: '#141C26', use: 'bottom of the dark gradient' },
  { name: 'white', hex: '#FFFFFF', use: 'the mark on photos and dark ui' },
]

const iconSet = [
  'adwaita',
  'ascii',
  'aurora',
  'blocks-sky',
  'fluent',
  'geometry-dash',
  'graphite',
  'holo',
  'ios18-dark',
  'ios18-tinted',
  'ios6',
  'midnight',
  'neon',
  'paper',
  'pixel',
  'sky',
  'space',
  'sunset',
  'terminal',
  'v1',
  'v2',
  'winter',
]

const faces = ['look', 'blink', 'wink', 'happy', 'sleepy', 'surprised', 'calm', 'thinking', 'typing', 'love', 'nod', 'shake', 'confused']

const emojiSets: Array<{
  title: string
  about: string
  link?: string
  folder: string
  prefix?: string
  items: string[]
  adaptive?: boolean
}> = [
  {
    title: 'animated emoji',
    about: 'the bubble in colour, for messages, names and reactions.',
    link: 'https://t.me/addemoji/teleAppBubble',
    folder: 'emoji',
    items: faces,
  },
  {
    title: 'adaptive emoji',
    about: 'one colour: telegram paints them in the colour of the text around them. the badges live here.',
    link: 'https://t.me/addemoji/teleAppAdaptiveBubble',
    folder: 'adaptive',
    items: [...faces, 'badge-circle', 'badge-squircle', 'badge-star', 'badge-star-check'],
    adaptive: true,
  },
  {
    title: 'stickers',
    about: 'the same faces at full size, plus the badges in blue and ink.',
    link: 'https://t.me/addstickers/teleAppBubbleStickers',
    folder: 'sticker',
    items: [...faces, 'badge-circle-blue', 'badge-circle-ink', 'badge-squircle-blue', 'badge-squircle-ink', 'badge-star-blue', 'badge-star-ink'],
  },
  {
    title: 'android animated emoji',
    about: 'the android peeking bubble in colour, with the same expressions.',
    link: 'https://t.me/addemoji/teleAndroidBubble',
    folder: 'android-emoji',
    prefix: 'tele-android-',
    items: faces,
  },
  {
    title: 'android adaptive emoji',
    about: 'one colour silhouette for android, plus circle, squircle and star badges.',
    link: 'https://t.me/addemoji/teleAndroidAdaptive',
    folder: 'android-adaptive',
    prefix: 'tele-android-',
    items: [...faces, 'badge-circle', 'badge-squircle', 'badge-star'],
    adaptive: true,
  },
  {
    title: 'android stickers',
    about: 'full-size animated android faces and badges.',
    link: 'https://t.me/addstickers/teleAndroidBubbleStickers',
    folder: 'android-sticker',
    prefix: 'tele-android-',
    items: [...faces, 'badge-circle', 'badge-squircle', 'badge-star'],
  },
]

let lottie: Promise<LottiePlayer> | null = null

function Tgs({ src, adaptive }: { src: string; adaptive?: boolean }) {
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = box.current!
    let stopped = false
    let animation: AnimationItem | null = null
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) animation?.play()
      else animation?.pause()
    })
    lottie ??= import('lottie-web/build/player/esm/lottie_light.min.js').then((m) => m.default)
    const data = fetch(src)
      .then((r) => r.arrayBuffer())
      .then((bytes) => {
        const head = new Uint8Array(bytes, 0, 2)
        const gzipped = head[0] === 0x1f && head[1] === 0x8b
        return gzipped ? new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json() : JSON.parse(new TextDecoder().decode(bytes))
      })
    Promise.all([lottie, data]).then(([player, animationData]) => {
      if (stopped) return
      animation = player.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: false, animationData })
      el.classList.add('ready')
      visible.observe(el)
    })
    return () => {
      stopped = true
      visible.disconnect()
      animation?.destroy()
    }
  }, [src])
  return <span ref={box} class={adaptive ? 'emoji adaptive brand-tgs' : 'emoji brand-tgs'} />
}

function Files({ name, png = `${kit}/png/${name}-1024.png` }: { name: string; png?: string }) {
  const short = name.replace(/^mark-eyes-/, '')
  return (
    <div class="brand-cap">
      <span>{short}</span>
      <a href={`${kit}/svg/${name.startsWith('mark-eyes-') ? 'eyes/' : ''}${name}.svg`} download>
        svg
      </a>
      <a href={png} download>
        png
      </a>
    </div>
  )
}

function Construction() {
  const centre = { x: 558.85, y: 462.19 }
  const from = { x: 451.62, y: 538.75 }
  const to = { x: from.x * 0.99675 - 90.325, y: from.y * 0.99675 + 87.153 }
  return (
    <svg class="brand-build" viewBox="300 300 440 440" role="img" aria-label="how the mark is built">
      <defs>
        <mask id="build-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <rect width="1024" height="1024" fill="#fff" />
          <path d={bubble} fill="#000" stroke="#000" stroke-width="47" stroke-linejoin="round" />
        </mask>
        <marker id="build-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10Z" fill="#fff" />
        </marker>
      </defs>
      <g mask="url(#build-gap)">
        <path d={bubble} transform={backTransform} fill="#17212D" fill-opacity="0.41" />
      </g>
      <path d={bubble} fill="#17212D" />
      <path d={bubble} transform={backTransform} fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="6 6" />
      <circle cx={centre.x} cy={centre.y} r="131.76" fill="none" stroke="#fff" stroke-opacity="0.8" stroke-width="2" stroke-dasharray="6 6" />
      <path d={`M${centre.x} ${centre.y}v131.76`} stroke="#fff" stroke-width="2" />
      <circle cx={centre.x} cy={centre.y} r="4" fill="#fff" />
      <text x={centre.x + 10} y={centre.y + 80} class="brand-label">
        r 131.76
      </text>
      <path d="M526.19 428.88A14.94 14.94 0 0 1 541.12 443.81V473.31A14.94 14.94 0 0 1 511.25 473.31V443.81A14.94 14.94 0 0 1 526.19 428.88ZM592.19 428.88A14.94 14.94 0 0 1 607.12 443.81V473.31A14.94 14.94 0 0 1 577.25 473.31V443.81A14.94 14.94 0 0 1 592.19 428.88Z" fill="#3CB0ED" />
      <path d="M511.25 412H541.12M511.25 405V419M541.12 405V419" stroke="#fff" stroke-width="2" />
      <text x="526.19" y="396" class="brand-label" text-anchor="middle">
        29.8 × 59.4
      </text>
      <path d={`M${from.x - 4} ${from.y + 4}L${to.x + 6} ${to.y - 6}`} stroke="#fff" stroke-width="2" marker-end="url(#build-arrow)" />
      <circle cx={from.x} cy={from.y} r="4" fill="#fff" />
      <text x={to.x + 64} y={to.y + 36} class="brand-label" text-anchor="middle">
        −90.3, +87.2 · 99.67%
      </text>
      <path d="M372 362L431 404" stroke="#fff" stroke-width="2" />
      <text x="318" y="352" class="brand-label">
        gap 23.5
      </text>
    </svg>
  )
}

function Dont({ text, children, bg = '#3CB0ED' }: { text: string; children: ComponentChildren; bg?: string }) {
  return (
    <figure class="brand-dont">
      <div class="brand-tile" style={{ background: bg }}>
        {children}
        <span class="brand-no" aria-hidden="true" />
      </div>
      <figcaption>{text}</figcaption>
    </figure>
  )
}

export function Brand() {
  const [, navigate] = useLocation()
  const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'night')
  const [toast, setToast] = useState('')
  const [trying, setTrying] = useState<Mood | null>(null)

  const internal = (to: string) => (e: MouseEvent) => !(e.ctrlKey || e.metaKey || e.shiftKey || e.button) && (e.preventDefault(), navigate(to))
  const copy = (hex: string) => {
    navigator.clipboard.writeText(hex)
    setToast(`copied ${hex}`)
  }

  useEffect(() => {
    const title = document.title
    document.title = 'brand · tele'
    return () => {
      document.title = title
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = night ? 'night' : 'day'
  }, [night])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div class="ref catalog-page brand-page">
      <header class="ref-bar">
        <a class="ref-home" href="/" onClick={internal('/')}>
          <Lockup height={30} live mood={trying ?? undefined} />
        </a>
        <span class="ref-slash">/</span>
        <span class="ref-title">brand</span>
        <a class="ref-skill" href={`${kit}/tele-brand-kit.zip`} download {...cheerProps}>
          download the kit
        </a>
        <button
          class="icon"
          onClick={() => {
            localStorage.setItem('theme', night ? 'day' : 'night')
            setNight(!night)
          }}
          aria-label="night mode"
        >
          <MoonIcon />
        </button>
      </header>
      <main class="ref-main">
        <article class="ref-doc doc">
          <div>
            <div class="brand-hero">
              <Mascot kind="avatar" size={88} class="brand-hero-mark" blink follow cheer />
              <div>
                <h1>tele brand</h1>
                <p>
                  the mark, its colours and every file in one place. vector first: each mark comes as an svg, and as pngs from 64 to 1024 px in
                  the kit.
                </p>
                <a class="brand-download" href={`${kit}/tele-brand-kit.zip`} download {...cheerProps}>
                  download the whole kit · zip, 8 MB
                </a>
              </div>
            </div>

            <h2>the mark</h2>
            <p>one bubble used twice, with two eyes. it's a chat app that looks back at you.</p>
            <div class="brand-grid">
              {marks.map((m) => (
                <figure key={m.name}>
                  <div class="brand-tile" style={{ background: m.bg }}>
                    <img src={`${kit}/svg/${m.name}.svg`} alt={m.name} loading="lazy" />
                  </div>
                  <Files name={m.name} />
                </figure>
              ))}
            </div>

            <h2>construction</h2>
            <div class="brand-build-row">
              <div class="brand-tile square" style={{ background: '#3CB0ED' }}>
                <Construction />
              </div>
              <ul>
                <li>
                  <b>one bubble, used twice.</b> the body is an exact circle, r 131.76 on the 1024 grid, with a tail at the lower left drawn as
                  smooth curves.
                </li>
                <li>
                  <b>the back bubble</b> is the same bubble at 99.67%, moved 90.3 left and 87.2 down.
                </li>
                <li>
                  <b>the gap</b> between them is 23.5 units, cut out of the back bubble around the front one.
                </li>
                <li>
                  <b>the eyes</b> are two pills, 29.8 × 59.4, cut out of the front bubble.
                </li>
                <li>
                  <b>the back bubble</b> is the front colour at 41% on blue and 45% on dark, or solid in one-colour versions.
                </li>
                <li>
                  <b>clear space:</b> a quarter of the mark's width on every side. <b>smallest size:</b> 16 px for the mark, 24 px for app icons.
                </li>
              </ul>
            </div>

            <h2>colours</h2>
            <p>click a colour to copy it.</p>
            <div class="brand-colours">
              {colours.map((c) => (
                <button key={c.name} class="brand-colour" onClick={() => copy(c.hex)}>
                  <span class="brand-chip" style={{ background: c.hex }} />
                  <b>{c.name}</b>
                  <code>{c.hex}</code>
                  <span>{c.use}</span>
                </button>
              ))}
            </div>
            <div class="brand-gradients">
              <button class="brand-gradient" style={{ background: 'linear-gradient(180deg, #3CB0ED, #2291D9)' }} onClick={() => copy('linear-gradient(180deg, #3CB0ED, #2291D9)')}>
                <span>brand gradient · #3CB0ED → #2291D9</span>
              </button>
              <button class="brand-gradient" style={{ background: 'linear-gradient(180deg, #202C3A, #141C26)' }} onClick={() => copy('linear-gradient(180deg, #202C3A, #141C26)')}>
                <span>dark gradient · #202C3A → #141C26</span>
              </button>
            </div>
            <p class="brand-files">
              as files:{' '}
              <a class="link" href={`${kit}/palette/palette.json`} download>
                palette.json
              </a>{' '}
              ·{' '}
              <a class="link" href={`${kit}/palette/palette.css`} download>
                palette.css
              </a>
            </p>

            <h2>typography</h2>
            <div class="brand-type">
              <div>
                <span class="brand-type-name">wordmark</span>
                <span class="brand-type-sample">
                  <Wordmark height={44} />
                </span>
                <span class="brand-type-note">google sans bold, always lowercase. the svg lockups have it as outlines</span>
              </div>
              <div>
                <span class="brand-type-name">text</span>
                <span class="brand-type-sample sans">settings → tele</span>
                <span class="brand-type-note">open sans, telegram desktop's font. tele's own texts are lowercase</span>
              </div>
              <div>
                <span class="brand-type-name">code</span>
                <span class="brand-type-sample mono">tg.call('help.getConfig')</span>
                <span class="brand-type-note">cascadia mono, consolas, menlo</span>
              </div>
            </div>

            <h2>eye expressions</h2>
            <p>the same mark with different eyes, for stickers, empty states, reactions and posts. hover one and the logo up top tries it on.</p>
            <div class="brand-grid eyes">
              {moods.map((mood) => (
                <figure key={mood} onPointerEnter={() => setTrying(mood)} onPointerLeave={() => setTrying(null)}>
                  <div class="brand-tile square" style={{ background: '#3CB0ED' }}>
                    <Mascot mood={mood} kind="ink" follow={mood === 'center'} />
                  </div>
                  <Files name={`mark-eyes-${mood}`} png={`${kit}/png/eyes/mark-eyes-${mood}-1024.png`} />
                </figure>
              ))}
            </div>

            <h2>emoji and stickers</h2>
            <p>sending custom emoji needs telegram premium; everyone sees them. each file below is the .tgs telegram uses.</p>
            {emojiSets.map((set) => {
              const prefix = set.prefix ?? 'tele-'
              return (
                <div key={set.folder} class="brand-emoji">
                  <div class="brand-emoji-head">
                    <h3>{set.title}</h3>
                    {set.link && (
                      <a class="brand-download" href={set.link} target="_blank" rel="noopener" {...cheerProps}>
                        add to telegram
                      </a>
                    )}
                  </div>
                  <p>{set.about}</p>
                  <div class="brand-set">
                    {set.items.map((name) => (
                      <a key={name} href={`${kit}/emoji/${set.folder}/${prefix}${name}.tgs`} download>
                        <Tgs src={`${kit}/emoji/${set.folder}/${prefix}${name}.tgs`} adaptive={set.adaptive} />
                        <span>{name.replace(/^badge-/, '')}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )
            })}

            <h2>app icons and avatars</h2>
            <div class="brand-grid">
              {icons.map((i) => (
                <figure key={i.name}>
                  <div class="brand-tile square" style={{ background: i.bg }}>
                    <img class={i.round ? 'round' : undefined} src={`${kit}/svg/${i.name}.svg`} alt={i.name} loading="lazy" />
                  </div>
                  <Files name={i.name} />
                </figure>
              ))}
            </div>
            <p>avatars are square on purpose: telegram crops them to a circle, and the mark sits inside that circle.</p>
            <h3>tele for android</h3>
            <p>
              the{' '}
              <a class="link" href="/android" onClick={internal('/android')}>
                android patchset
              </a>{' '}
              uses its own icon: the blue bubble peeking out of a dark background. everything else follows the brand above.
            </p>
            <div class="brand-grid">
              {androidIcons.map((i) => (
                <figure key={i.name}>
                  <div class="brand-tile square" style={{ background: i.bg }}>
                    <img class={i.round ? 'round' : undefined} src={`${kit}/svg/${i.name}.svg`} alt={i.name} loading="lazy" />
                  </div>
                  <Files name={i.name} />
                </figure>
              ))}
            </div>
            <h3>the app icon set</h3>
            <p>
              the {iconSet.length} designs tele ships in settings → interface → app icon. here as 256 px squircles, the kit has them at 1024 px.
            </p>
            <div class="brand-set">
              {iconSet.map((name) => (
                <a key={name} href={`${kit}/icons/icon-${name}-squircle.png`} download>
                  <img src={`${kit}/icons/icon-${name}-squircle.png`} alt="" loading="lazy" width={256} height={256} />
                  <span>{name}</span>
                </a>
              ))}
            </div>
            <h3>the android app icon set</h3>
            <p>
              the same {iconSet.length} styles adapted for{' '}
              <a class="link" href="/android" onClick={internal('/android')}>
                tele for android
              </a>
              , available in settings → chat settings → app icon without premium.
            </p>
            <div class="brand-set">
              {iconSet.map((name) => (
                <a key={name} href={`${kit}/icons/android/icon-${name}-squircle.png`} download>
                  <img src={`${kit}/icons/android/icon-${name}-squircle.png`} alt="" loading="lazy" width={256} height={256} />
                  <span>{name}</span>
                </a>
              ))}
            </div>

            <h2>lockups</h2>
            <div class="brand-grid lockups">
              {lockups.map((l) => (
                <figure key={l.name}>
                  <div class="brand-tile wide" style={{ background: l.bg }}>
                    <img src={`${kit}/svg/${l.name}.svg`} alt={l.name} loading="lazy" />
                  </div>
                  <Files name={l.name} />
                </figure>
              ))}
            </div>

            <h2>don't</h2>
            <p>the mark is patient, but please don't.</p>
            <div class="brand-grid donts">
              <Dont text="stretch or squash it">
                <img src={`${kit}/svg/mark-dark.svg`} alt="" style={{ transform: 'scaleX(1.45)' }} />
              </Dont>
              <Dont text="rotate it">
                <img src={`${kit}/svg/mark-dark.svg`} alt="" style={{ transform: 'rotate(-28deg)' }} />
              </Dont>
              <Dont text="change the eyes">
                <svg viewBox="334.5 330.4 356.1 364.1" class="brand-wrong">
                  <path d={bubble} transform={backTransform} fill="#17212D" fill-opacity="0.41" />
                  <path d={bubble} fill="#17212D" />
                  <circle cx="520" cy="455" r="22" fill="#3CB0ED" />
                  <circle cx="606" cy="455" r="12" fill="#3CB0ED" />
                </svg>
              </Dont>
              <Dont text="use other colours" bg="#FFFFFF">
                <img src={`${kit}/svg/mark-blue.svg`} alt="" style={{ filter: 'hue-rotate(150deg) saturate(1.6)' }} />
              </Dont>
              <Dont text="add outlines, shadows or effects">
                <img src={`${kit}/svg/mark-dark.svg`} alt="" style={{ filter: 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #fff) drop-shadow(6px 8px 4px rgb(0 0 0 / 0.55))' }} />
              </Dont>
              <Dont text="put the dark mark on dark" bg="#202C3A">
                <img src={`${kit}/svg/mark-dark.svg`} alt="" />
              </Dont>
              <Dont text="put the blue mark on blue" bg="#2FA1E3">
                <img src={`${kit}/svg/mark-blue.svg`} alt="" />
              </Dont>
              <Dont text="capitalise the wordmark" bg="#17212D">
                <span class="brand-caps">Tele</span>
              </Dont>
            </div>
          </div>
          <footer class="ref-end">tele isn't made by telegram and isn't affiliated with it</footer>
        </article>
      </main>
      {toast && <div class="toast">{toast}</div>}
    </div>
  )
}
