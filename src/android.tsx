import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { useLocation, useRoute } from 'wouter-preact'
import { androidApk, androidBuild, androidChats, androidTag, androidUpstream } from './android-chats'
import type { Chat, Message } from './chats'
import { CustomEmoji } from './emoji'
import { BackIcon, CloseIcon, CodeIcon, DownIcon, IssueIcon, MoonIcon, SearchIcon } from './icons'
import { Markup } from './markup'
import { Ui, type Photo } from './ui'
import './android.css'

const shortTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const shortDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const longDay = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' })
const longDayYear = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

function listDate(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  if (date.toDateString() === now.toDateString()) return shortTime.format(date)
  if (now.getTime() - date.getTime() < 6 * 86_400_000) return weekday.format(date)
  return shortDay.format(date)
}

function pillDate(iso: string) {
  const date = new Date(iso)
  return (date.getFullYear() === new Date().getFullYear() ? longDay : longDayYear).format(date)
}

const iconBase = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const

const ChatsTabIcon = ({ active }: { active?: boolean }) => (
  <svg {...iconBase} fill={active ? 'currentColor' : 'none'}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)

const FeaturesTabIcon = ({ active }: { active?: boolean }) => (
  <svg {...iconBase} fill={active ? 'currentColor' : 'none'}>
    <path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3Z" />
  </svg>
)

const DownloadTabIcon = () => (
  <svg {...iconBase}>
    <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />
  </svg>
)

const SettingsTabIcon = ({ active }: { active?: boolean }) => (
  <svg {...iconBase}>
    <circle cx="12" cy="12" r="3" fill={active ? 'currentColor' : 'none'} />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
)

const SunIcon = () => (
  <svg {...iconBase}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)

const DesktopIcon = () => (
  <svg {...iconBase}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8m-4-4v4" />
  </svg>
)

const ShieldIcon = () => (
  <svg {...iconBase}>
    <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg {...iconBase} width={18} height={18}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

function StatusBar() {
  const [clock, setClock] = useState(() => shortTime.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setClock(shortTime.format(new Date())), 15_000)
    return () => clearInterval(id)
  }, [])
  return (
    <div class="and-statusbar" aria-hidden="true">
      <span class="and-status-time">{clock}</span>
      <span class="and-status-icons">
        <svg viewBox="0 0 18 14" width="14" height="11" fill="currentColor">
          <path d="M9 11.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.6-2.3a5.4 5.4 0 0 1 7.2 0l-1.2 1.3a3.6 3.6 0 0 0-4.8 0L5.4 8.9ZM2.2 5.7a9.7 9.7 0 0 1 13.6 0l-1.2 1.3a7.9 7.9 0 0 0-11.2 0L2.2 5.7Z" />
        </svg>
        <svg viewBox="0 0 16 14" width="13" height="11" fill="currentColor">
          <rect x="1" y="9" width="2.4" height="4" rx="0.6" />
          <rect x="5" y="6.5" width="2.4" height="6.5" rx="0.6" />
          <rect x="9" y="4" width="2.4" height="9" rx="0.6" />
          <rect x="13" y="1.5" width="2.4" height="11.5" rx="0.6" />
        </svg>
        <svg viewBox="0 0 22 12" width="18" height="10" fill="none">
          <rect x="1" y="1" width="17" height="10" rx="2.5" stroke="currentColor" stroke-width="1.5" />
          <rect x="3" y="3" width="12" height="6" rx="1" fill="currentColor" />
          <path d="M20 4.2v3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </span>
    </div>
  )
}

function Avatar({ chat, size = 50 }: { chat: Chat; size?: number }) {
  return (
    <span
      class={chat.avatar.src ? 'avatar' : `avatar letter ${chat.avatar.color}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundImage: chat.avatar.src ? `url(${chat.avatar.src})` : '',
      }}
    >
      {chat.avatar.icon && <CustomEmoji id={chat.avatar.icon} alt="" loop={false} />}
    </span>
  )
}

function Name({ chat, row }: { chat: Chat; row?: boolean }) {
  return (
    <span class="name">
      {row && chat.channel && <i class="channel-icon" />}
      <b>{chat.title}</b>
      {chat.verified && (
        <span class="verified" title="verified">
          <i class="star" />
          <i class="check" />
        </span>
      )}
    </span>
  )
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query)
  if (at < 0 || query.startsWith('#')) return <>{text}</>
  const from = Math.max(0, at - 20)
  return (
    <>
      {from > 0 && '…'}
      {text.slice(from, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

function BottomNav({ active, onNav }: { active: 'chats' | 'features' | 'download' | 'settings'; onNav: (to: string) => void }) {
  const items: { id: 'chats' | 'features' | 'download' | 'settings'; label: string; to: string; icon: (on: boolean) => preact.JSX.Element }[] = [
    { id: 'chats', label: 'Chats', to: '/android/chats', icon: (on) => <ChatsTabIcon active={on} /> },
    { id: 'features', label: 'Features', to: '/android/features', icon: (on) => <FeaturesTabIcon active={on} /> },
    { id: 'download', label: 'Download', to: '/android/download', icon: () => <DownloadTabIcon /> },
    { id: 'settings', label: 'Settings', to: '/android/settings', icon: (on) => <SettingsTabIcon active={on} /> },
  ]
  return (
    <nav class="and-bottom-bar" aria-label="Primary navigation">
      <div class="and-glass-pill">
        {items.map((item) => {
          const on = active === item.id
          return (
            <button key={item.id} class={on ? 'and-tab on' : 'and-tab'} onClick={() => onNav(item.to)}>
              <span class="and-tab-icon">{item.icon(on)}</span>
              <span class="and-tab-label">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function ChatListScreen({
  query,
  scope,
  searching,
  night,
  onQuery,
  onScope,
  onSearching,
  onNight,
  onOpenChat,
  onNav,
  inputRef,
}: {
  query: string
  scope: string | null
  searching: boolean
  night: boolean
  onQuery: (q: string) => void
  onScope: (s: string | null) => void
  onSearching: (v: boolean) => void
  onNight: () => void
  onOpenChat: (path: string) => void
  onNav: (to: string) => void
  inputRef: { current: HTMLInputElement | null }
}) {
  const q = query.trim().toLowerCase()
  const scoped = androidChats.find((c) => c.id === scope)

  const results = useMemo(() => {
    if (!q) return null
    const pool = scoped ? [scoped] : androidChats
    const found = scoped ? [] : androidChats.filter((c) => c.title.toLowerCase().includes(q))
    const messages = pool
      .flatMap((chat) => chat.messages.filter((m) => m.plain!.toLowerCase().includes(q)).map((m) => ({ chat, m })))
      .sort((a, b) => b.m.date.localeCompare(a.m.date))
    return { found, messages }
  }, [q, scoped])

  useEffect(() => {
    if (searching) inputRef.current?.focus()
  }, [searching])

  return (
    <div class="and-screen and-list-screen">
      <header class="and-topbar">
        {searching ? (
          <div class="and-search-bar">
            <button
              class="and-icon-btn"
              onClick={() => {
                onQuery('')
                onScope(null)
                onSearching(false)
              }}
              aria-label="close search"
            >
              <BackIcon />
            </button>
            {scoped && (
              <span class="and-scope-chip">
                {scoped.title}
                <button onClick={() => onScope(null)} aria-label="clear scope">
                  <CloseIcon />
                </button>
              </span>
            )}
            <input
              ref={inputRef}
              value={query}
              placeholder={scoped ? `Search in ${scoped.title}` : 'Search'}
              onInput={(e) => onQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onQuery('')
                  onScope(null)
                  onSearching(false)
                }
                if (e.key === 'Backspace' && !query && scoped) onScope(null)
              }}
            />
            {(query || scoped) && (
              <button
                class="and-icon-btn"
                onClick={() => {
                  onQuery('')
                  onScope(null)
                }}
                aria-label="clear"
              >
                <CloseIcon />
              </button>
            )}
          </div>
        ) : (
          <>
            <div class="and-brand-title">
              <img src="/android/icon.png" alt="" width={26} height={26} />
              <span>tele #{androidBuild}</span>
            </div>
            <div class="and-topbar-actions">
              <button class="and-icon-btn" onClick={onNight} aria-label="toggle theme" title="Toggle theme">
                {night ? <SunIcon /> : <MoonIcon />}
              </button>
              <button class="and-icon-btn" onClick={() => onSearching(true)} aria-label="search">
                <SearchIcon />
              </button>
            </div>
          </>
        )}
      </header>

      <div class="and-list-scroll">
        {!results &&
          androidChats.map((c) => {
            const last = c.messages.at(-1)!
            return (
              <button key={c.id} class="and-chat-row" onClick={() => onOpenChat(c.id === 'tele' ? '/android' : `/android/${c.id}`)}>
                <Avatar chat={c} size={52} />
                <span class="and-row-body">
                  <span class="and-row-top">
                    <Name chat={c} row />
                    <span class="and-row-date">{listDate(last.date)}</span>
                  </span>
                  <span class="and-row-bottom">
                    <span class="and-row-preview">{last.photo ? 'Photo' : last.plain}</span>
                    {c.pinned && <i class="pin-icon" title="pinned" />}
                  </span>
                </span>
              </button>
            )
          })}

        {results && (
          <>
            {results.found.length > 0 && <div class="and-section-label">Chats</div>}
            {results.found.map((c) => (
              <button
                key={c.id}
                class="and-chat-row"
                onClick={() => {
                  onQuery('')
                  onSearching(false)
                  onOpenChat(c.id === 'tele' ? '/android' : `/android/${c.id}`)
                }}
              >
                <Avatar chat={c} size={48} />
                <span class="and-row-body">
                  <span class="and-row-top">
                    <Name chat={c} row />
                  </span>
                  <span class="and-row-preview">{c.subtitle}</span>
                </span>
              </button>
            ))}
            <div class="and-section-label">
              {results.messages.length === 0
                ? 'No messages found'
                : `${results.messages.length} message${results.messages.length === 1 ? '' : 's'}`}
            </div>
            {results.messages.slice(0, 150).map(({ chat, m }) => (
              <button
                key={`${chat.id}/${m.id}`}
                class="and-chat-row"
                onClick={() => {
                  onSearching(false)
                  onOpenChat(`/android/${chat.id}/${m.id}`)
                }}
              >
                <Avatar chat={chat} size={48} />
                <span class="and-row-body">
                  <span class="and-row-top">
                    <Name chat={chat} row />
                    <span class="and-row-date">{listDate(m.date)}</span>
                  </span>
                  <span class="and-row-preview">
                    <Highlighted text={m.plain!.replace(/\s+/g, ' ')} query={q} />
                  </span>
                </span>
              </button>
            ))}
          </>
        )}
      </div>

      <BottomNav active="chats" onNav={onNav} />
    </div>
  )
}

function AndroidBubble({ chat, m, onView }: { chat: Chat; m: Message; onView: (p: Photo) => void }) {
  const ui = useContext(Ui)
  const target = m.reply && chat.messages.find((x) => x.id === m.reply!.to)
  return (
    <div class={m.out ? 'msg out and-msg' : 'msg and-msg'} data-msg={m.id}>
      <div class={m.photo && !m.text ? 'bubble media-only and-bubble' : 'bubble and-bubble'}>
        {m.reply && target && (
          <button class="reply" onClick={() => ui.go(`/android/${chat.id}/${target.id}`)}>
            <b>{target.out ? 'You' : (chat.author ?? chat.title)}</b>
            <span>{m.reply.quote ?? target.plain}</span>
          </button>
        )}
        {m.photo && (
          <button class="photo" onClick={() => onView({ ...m.photo!, caption: m.plain })}>
            <img src={m.photo.src} alt={m.photo.alt} loading="lazy" />
          </button>
        )}
        {m.text && (
          <div class="text">
            <Markup source={m.text} />
            <span class="time" title={new Date(m.date).toString()}>
              {shortTime.format(new Date(m.date))}
              {m.out && <span class="ticks">✓✓</span>}
            </span>
          </div>
        )}
      </div>
      {m.buttons && (
        <div class="keys and-keys">
          {m.buttons.map((row, i) => (
            <div key={i} class="keys-row">
              {row.map((b) =>
                b.href.startsWith('/') ? (
                  <button key={b.text} onClick={() => ui.go(b.href)}>
                    {b.icon && <CustomEmoji id={b.icon} alt="" />}
                    {b.text}
                  </button>
                ) : (
                  <a key={b.text} href={b.href} target="_blank" rel="noopener noreferrer">
                    {b.icon && <CustomEmoji id={b.icon} alt="" />}
                    {b.text}
                  </a>
                ),
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const androidScrollMemory = new Map<string, number>()

function AndroidChatScreen({
  chat,
  jump,
  onBack,
  onView,
  onSearchIn,
  onNav,
}: {
  chat: Chat
  jump: number | null
  onBack: () => void
  onView: (p: Photo) => void
  onSearchIn: () => void
  onNav: (to: string) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [down, setDown] = useState(false)

  useLayoutEffect(() => {
    const el = scroller.current!
    if (jump !== null) {
      const target = el.querySelector<HTMLElement>(`[data-msg="${jump}"]`)
      if (target) {
        target.scrollIntoView({ block: 'center' })
        target.classList.remove('flash')
        void target.offsetWidth
        target.classList.add('flash')
        return
      }
    }
    el.scrollTop = androidScrollMemory.get(chat.id) ?? (chat.openAt === 'bottom' ? el.scrollHeight : 0)
  }, [chat.id, jump])

  const groups: { key: string; label: string; messages: Message[] }[] = []
  for (const m of chat.messages) {
    const key = new Date(m.date).toDateString()
    if (groups.at(-1)?.key !== key) groups.push({ key, label: pillDate(m.date), messages: [] })
    groups.at(-1)!.messages.push(m)
  }

  const footerAction =
    chat.id === 'download'
      ? { label: `DOWNLOAD ${androidApk.name.toUpperCase()}`, href: androidApk.url, external: true }
      : chat.id === 'features'
        ? { label: 'SEARCH FEATURES', onClick: onSearchIn }
        : chat.id === 'safe'
          ? { label: 'VIEW ATTESTATIONS ON GITHUB', href: 'https://github.com/gettele/android/attestations', external: true }
          : { label: 'DOWNLOAD APK', onClick: () => onNav('/android/download') }

  return (
    <main class={chat.pinnedMessage ? 'and-screen and-chat-screen has-pinned' : 'and-screen and-chat-screen'}>
      <div class="and-chat-top-chrome">
        <header class="and-chat-head">
          <button class="and-glass-circle" onClick={onBack} aria-label="back to chats">
            <BackIcon />
          </button>
          <button class="and-glass-title-pill" onClick={onBack}>
            <Avatar chat={chat} size={32} />
            <div class="and-chat-head-text">
              <Name chat={chat} />
              <span class="subtitle">{chat.subtitle}</span>
            </div>
          </button>
          <button class="and-glass-circle" onClick={onSearchIn} aria-label={`search in ${chat.title}`}>
            <SearchIcon />
          </button>
        </header>

        {chat.pinnedMessage && (
          <button
            class="and-pinned"
            onClick={() => chat.pinnedMessage!.to && onNav(`/android/${chat.id}/${chat.pinnedMessage!.to}`)}
            disabled={!chat.pinnedMessage.to}
          >
            <b>Pinned Message</b>
            <span>{chat.pinnedMessage.text}</span>
          </button>
        )}
      </div>

      <div
        class="and-chat-scroll"
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget
          androidScrollMemory.set(chat.id, el.scrollTop)
          setDown(el.scrollHeight - el.scrollTop - el.clientHeight > 500)
        }}
      >
        <div class="and-messages">
          {groups.map((g) => (
            <section key={g.key} class="group">
              <div class="pill and-pill">
                <span>{g.label}</span>
              </div>
              {g.messages.map((m) => (
                <AndroidBubble key={m.id} chat={chat} m={m} onView={onView} />
              ))}
            </section>
          ))}
        </div>
      </div>

      {down && (
        <button
          class="and-to-bottom"
          onClick={() => scroller.current!.scrollTo({ top: scroller.current!.scrollHeight, behavior: 'smooth' })}
          aria-label="scroll to bottom"
        >
          <DownIcon />
        </button>
      )}

      <div class="and-channel-bar">
        {footerAction.href ? (
          <a class="and-channel-btn" href={footerAction.href} target="_blank" rel="noopener noreferrer">
            {footerAction.label}
          </a>
        ) : (
          <button class="and-channel-btn" onClick={footerAction.onClick}>
            {footerAction.label}
          </button>
        )}
      </div>
    </main>
  )
}

function SettingsScreen({
  night,
  onNight,
  onNav,
}: {
  night: boolean
  onNight: () => void
  onNav: (to: string) => void
}) {
  return (
    <div class="and-screen and-settings-screen">
      <header class="and-topbar">
        <div class="and-brand-title">
          <span>Settings</span>
        </div>
        <div class="and-topbar-actions">
          <button class="and-icon-btn" onClick={onNight} aria-label="toggle theme">
            {night ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      <div class="and-settings-scroll">
        <div class="and-profile-hero">
          <img src="/android/icon.png" alt="tele for android" width={76} height={76} />
          <h1>tele for android</h1>
          <p>
            {androidTag} · telegram {androidUpstream}
          </p>
        </div>

        <div class="and-card">
          <div class="and-card-title">Appearance</div>
          <button class="and-setting-row" onClick={onNight}>
            <span class="and-setting-icon">
              <MoonIcon />
            </span>
            <span class="and-setting-text">
              <b>Night mode</b>
              <span>{night ? 'Dark blue theme' : 'Light day theme'}</span>
            </span>
            <span class={night ? 'and-switch on' : 'and-switch'} />
          </button>
        </div>

        <div class="and-card">
          <div class="and-card-title">Tele for Android</div>
          <button class="and-setting-row" onClick={() => onNav('/android/download')}>
            <span class="and-setting-icon accent">
              <DownloadTabIcon />
            </span>
            <span class="and-setting-text">
              <b>Download APK</b>
              <span>{androidApk.name}</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </button>
          <button class="and-setting-row" onClick={() => onNav('/android/features')}>
            <span class="and-setting-icon green">
              <FeaturesTabIcon />
            </span>
            <span class="and-setting-text">
              <b>All features</b>
              <span>{androidChats.find((c) => c.id === 'features')?.subtitle}</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </button>
          <button class="and-setting-row" onClick={() => onNav('/android/safe')}>
            <span class="and-setting-icon cyan">
              <ShieldIcon />
            </span>
            <span class="and-setting-text">
              <b>Verify download</b>
              <span>GitHub build provenance attestation</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </button>
        </div>

        <div class="and-card">
          <div class="and-card-title">More</div>
          <button class="and-setting-row" onClick={() => onNav('/')}>
            <span class="and-setting-icon">
              <DesktopIcon />
            </span>
            <span class="and-setting-text">
              <b>tele for desktop</b>
              <span>Windows, Linux & macOS</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </button>
          <a class="and-setting-row" href="https://github.com/gettele/android" target="_blank" rel="noopener noreferrer">
            <span class="and-setting-icon">
              <CodeIcon />
            </span>
            <span class="and-setting-text">
              <b>Source code</b>
              <span>github.com/gettele/android</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </a>
          <a class="and-setting-row" href="https://github.com/gettele/android/issues" target="_blank" rel="noopener noreferrer">
            <span class="and-setting-icon">
              <IssueIcon />
            </span>
            <span class="and-setting-text">
              <b>Report a problem</b>
              <span>Open an issue on GitHub</span>
            </span>
            <span class="and-chevron">
              <ChevronRightIcon />
            </span>
          </a>
        </div>

        <p class="and-settings-foot">tele isn't made by telegram and isn't affiliated with it</p>
      </div>

      <BottomNav active="settings" onNav={onNav} />
    </div>
  )
}

function Viewer({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <div class="viewer" onClick={onClose}>
      <button class="icon viewer-close" aria-label="close">
        <CloseIcon />
      </button>
      <img src={photo.src} alt={photo.alt} onClick={(e) => e.stopPropagation()} />
      {photo.caption && <p onClick={(e) => e.stopPropagation()}>{photo.caption}</p>}
    </div>
  )
}

export function AndroidSite() {
  const [, params] = useRoute<{ section?: string; id?: string }>('/android/:section?/:id?')
  const [, navigate] = useLocation()

  const section = params?.section ?? 'tele'
  const jump = params?.id ? Number(params.id) : null
  const isList = section === 'chats'
  const isSettings = section === 'settings'
  const activeChat = androidChats.find((c) => c.id === section) ?? androidChats[0]

  const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'night')
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [toast, setToast] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = night ? 'night' : 'day'
  }, [night])

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'tele for android'
    return () => {
      document.title = prevTitle
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (params?.section && !isList && !isSettings && !androidChats.some((c) => c.id === params.section)) {
      navigate('/android', { replace: true })
    }
  }, [params?.section])

  const toggleNight = () => {
    localStorage.setItem('theme', night ? 'day' : 'night')
    setNight(!night)
  }

  const ui = useMemo(
    () => ({
      search: (q: string, s?: string) => {
        setScope(s ?? null)
        setQuery(q)
        setSearching(true)
        navigate('/android/chats')
        setTimeout(() => inputRef.current?.focus(), 0)
      },
      view: setPhoto,
      copy: (text: string) => {
        navigator.clipboard.writeText(text)
        setToast('Copied to clipboard')
      },
      go: (to: string) => navigate(to, { state: { back: true } }),
    }),
    [],
  )

  return (
    <Ui.Provider value={ui}>
      <div class="and-stage">
        {photo && <Viewer photo={photo} onClose={() => setPhoto(null)} />}

        <div class="and-desktop-bar">
          <button class="and-desk-pill" onClick={() => navigate('/')}>
            <DesktopIcon />
            <span>Desktop</span>
          </button>
          <button class="and-desk-pill" onClick={toggleNight} aria-label="Toggle theme">
            {night ? <SunIcon /> : <MoonIcon />}
            <span>{night ? 'Day' : 'Night'}</span>
          </button>
          <a class="and-desk-pill" href="https://github.com/gettele/android" target="_blank" rel="noopener noreferrer">
            <CodeIcon />
            <span>GitHub</span>
          </a>
        </div>

        <div class="and-phone">
          <img class="and-phone-frame" src="/android/pixel7-frame.webp" alt="" draggable={false} />
          <div class="and-phone-screen">
            <StatusBar />
            <div class="and-app-host">
              {isList ? (
                <ChatListScreen
                  query={query}
                  scope={scope}
                  searching={searching}
                  night={night}
                  onQuery={setQuery}
                  onScope={setScope}
                  onSearching={setSearching}
                  onNight={toggleNight}
                  onOpenChat={(path) => navigate(path, { state: { back: true } })}
                  onNav={(to) => navigate(to)}
                  inputRef={inputRef}
                />
              ) : isSettings ? (
                <SettingsScreen night={night} onNight={toggleNight} onNav={(to) => navigate(to)} />
              ) : (
                <AndroidChatScreen
                  chat={activeChat}
                  jump={jump}
                  onBack={() => navigate('/android/chats')}
                  onView={setPhoto}
                  onSearchIn={() => ui.search('', activeChat.id)}
                  onNav={(to) => navigate(to, { state: { back: true } })}
                />
              )}
              {toast && <div class="and-toast">{toast}</div>}
            </div>
            <div class="and-gesture-bar" aria-hidden="true">
              <span />
            </div>
            <img class="and-phone-mask" src="/android/pixel7-mask.webp" alt="" draggable={false} />
          </div>
        </div>
      </div>
    </Ui.Provider>
  )
}
