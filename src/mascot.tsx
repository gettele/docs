import { useEffect, useId, useRef, useState } from 'preact/hooks'

export type Mood =
  | 'center'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'up-right'
  | 'up-left'
  | 'down-right'
  | 'down-left'
  | 'closed'
  | 'wink'
  | 'big'
  | 'happy'
  | 'sleepy'

export const moods: Mood[] = ['center', 'left', 'right', 'up', 'down', 'up-right', 'up-left', 'down-right', 'down-left', 'closed', 'wink', 'big', 'happy', 'sleepy']

export const bubble =
  'M451.62 538.75C450.85 550.33 448.26 563.58 444.62 574.12C442.87 580.18 440.33 586.2 437.38 591.75C435.56 594.78 434.09 597.73 431.88 600.62C431.33 602.54 424.72 608.16 426.5 609.38C441.15 609.29 456.77 606.24 470.38 602.75C477.76 600.94 485.26 598.49 492.25 595.75C499.8 593.38 506.8 588.57 514.12 586.12A131.76 131.76 0 1 0 451.62 538.75Z'
export const backTransform = 'translate(-90.325 87.153) scale(0.99675)'
export const wordmark =
  'M 442.49,168.64 v -27.77 h 22.07 v -35.71 h 32.48 v 35.71 h 31 v 27.77 h -31 v 52.32 q 0,9.17 3.72,13.64 3.72,4.21 12.15,4.21 3.96,0 7.44,-0.99 3.47,-1.24 8.68,-4.46 v 31.74 q -5.45,1.98 -11.16,2.97 -5.45,1.24 -11.40,1.24 -19.59,0 -30.75,-11.16 -11.16,-11.40 -11.16,-31.24 v -58.28 z M 607.91,271.31 q -19.09,0 -34.22,-8.68 -14.88,-8.68 -23.56,-23.80 -8.43,-15.12 -8.43,-34.47 0,-18.10 8.43,-33.48 8.43,-15.37 23.06,-24.55 14.63,-9.42 33.48,-9.42 20.33,0 34.22,8.68 13.88,8.68 21.08,23.31 7.19,14.38 7.19,31.99 0,3.96 -0.24,6.94 -0.24,2.72 -0.49,3.96 h -94.73 q 0.99,7.19 3.96,12.64 4.71,8.92 12.64,13.64 8.18,4.46 18.10,4.46 11.65,0 19.59,-4.96 7.93,-5.20 12.4,-12.89 l 26.28,12.89 q -8.92,15.62 -23.31,24.8 -14.38,8.92 -35.46,8.92 z m -32.98,-82.58 h 62.99 q -0.24,-4.21 -2.48,-8.68 -2.23,-4.46 -6.2,-8.18 -3.96,-3.72 -9.67,-5.95 -5.45,-2.48 -12.64,-2.48 -9.42,0 -17.36,4.96 -7.68,4.96 -12.15,13.64 -1.48,3.22 -2.48,6.69 z M 693.47,267.34 V 89.78 h 32.48 V 267.34 Z M 816.48,271.31 q -19.09,0 -34.22,-8.68 -14.88,-8.68 -23.56,-23.80 -8.43,-15.12 -8.43,-34.47 0,-18.10 8.43,-33.48 8.43,-15.37 23.06,-24.55 14.63,-9.42 33.48,-9.42 20.33,0 34.22,8.68 13.88,8.68 21.08,23.31 7.19,14.38 7.19,31.99 0,3.96 -0.24,6.94 -0.24,2.72 -0.49,3.96 h -94.73 q 0.99,7.19 3.96,12.64 4.71,8.92 12.64,13.64 8.18,4.46 18.10,4.46 11.65,0 19.59,-4.96 7.93,-5.20 12.4,-12.89 l 26.28,12.89 q -8.92,15.62 -23.31,24.8 -14.38,8.92 -35.46,8.92 z m -32.98,-82.58 h 62.99 q -0.24,-4.21 -2.48,-8.68 -2.23,-4.46 -6.2,-8.18 -3.96,-3.72 -9.67,-5.95 -5.45,-2.48 -12.64,-2.48 -9.42,0 -17.36,4.96 -7.68,4.96 -12.15,13.64 -1.48,3.22 -2.48,6.69 z'

const n = (value: number) => Number(value.toFixed(2))
const pill = (x: number, y: number) =>
  `M${x} ${y}A14.94 14.94 0 0 1 ${n(x + 14.93)} ${n(y + 14.93)}V${n(y + 44.43)}A14.94 14.94 0 0 1 ${n(x - 14.94)} ${n(y + 44.43)}V${n(y + 14.93)}A14.94 14.94 0 0 1 ${x} ${y}Z`
const lid = (x: number) => `M${x} 459.81H${n(x + 21.81)}A10.75 10.75 0 0 1 ${n(x + 21.81)} 481.32H${x}A10.75 10.75 0 0 1 ${x} 459.81Z`
const open = pill(526.19, 428.88) + pill(592.19, 428.88)

const glance: Partial<Record<Mood, [number, number]>> = {
  left: [-16, 0],
  right: [16, 0],
  up: [0, -18],
  down: [0, 16],
  'up-right': [13, -14],
  'up-left': [-13, -14],
  'down-right': [13, 12],
  'down-left': [-13, 12],
}

type Eyes = { d: string; arc?: boolean }

const eyes = (mood: Mood): Eyes => {
  switch (mood) {
    case 'closed':
      return { d: lid(515.28) + lid(581.28) }
    case 'wink':
      return { d: pill(526.19, 428.88) + lid(581.28) }
    case 'big':
      return {
        d: 'M524.19 423.53A16.73 16.73 0 0 1 540.92 440.26V476.86A16.73 16.73 0 0 1 507.46 476.86V440.26A16.73 16.73 0 0 1 524.19 423.53ZM594.19 423.53A16.73 16.73 0 0 1 610.92 440.26V476.86A16.73 16.73 0 0 1 577.46 476.86V440.26A16.73 16.73 0 0 1 594.19 423.53Z',
      }
    case 'happy':
      return { d: 'M510.19 470.06Q526.19 446.06 542.19 470.06M576.19 470.06Q592.19 446.06 608.19 470.06', arc: true }
    case 'sleepy':
      return { d: 'M507.19 471.56Q526.19 481.16 545.19 471.56M573.19 471.56Q592.19 481.16 611.19 471.56', arc: true }
    default:
      return { d: open }
  }
}

let cheer = 0
const cheerers = new Set<(on: boolean) => void>()

export function setCheer(on: boolean) {
  cheer = Math.max(0, cheer + (on ? 1 : -1))
  for (const listener of cheerers) listener(cheer > 0)
}

export const cheerProps = {
  onPointerEnter: () => setCheer(true),
  onPointerLeave: () => setCheer(false),
  onFocus: () => setCheer(true),
  onBlur: () => setCheer(false),
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const random = (from: number, to: number) => from + Math.random() * (to - from)

export type Behaviour = { blink?: boolean; follow?: boolean; cheer?: boolean; dart?: boolean }

export function Mascot({
  mood = 'center',
  kind = 'mark',
  size,
  blink,
  follow,
  cheer: cheers,
  dart,
  class: className,
  label,
}: {
  mood?: Mood
  kind?: 'mark' | 'ink' | 'avatar' | 'dark'
  size?: number
  class?: string
  label?: string
} & Behaviour) {
  const id = useId().replace(/[^\w-]/g, '')
  const root = useRef<SVGSVGElement>(null)
  const look = useRef<SVGGElement>(null)
  const [blinking, setBlinking] = useState(false)
  const [happy, setHappy] = useState(false)
  const [darted, setDarted] = useState<Mood | null>(null)

  useEffect(() => {
    if (!cheers) return
    setHappy(cheer > 0)
    cheerers.add(setHappy)
    return () => void cheerers.delete(setHappy)
  }, [cheers])

  useEffect(() => {
    if (!blink || still()) return
    let timer = 0
    const schedule = (wait: number) => {
      timer = window.setTimeout(() => {
        if (document.hidden) return schedule(random(2000, 5000))
        setBlinking(true)
        timer = window.setTimeout(() => {
          setBlinking(false)
          schedule(Math.random() < 0.2 ? 180 : random(2500, 6500))
        }, 130)
      }, wait)
    }
    schedule(random(1200, 4000))
    return () => clearTimeout(timer)
  }, [blink])

  useEffect(() => {
    if (!dart || still()) return
    const path: Mood[] = ['left', 'right', 'up-left', 'center', 'down-right', 'up-right', 'left', 'down-left', 'right', 'center']
    let at = 0
    let timer = 0
    const step = () => {
      setDarted(path[at++ % path.length])
      timer = window.setTimeout(step, random(260, 900))
    }
    step()
    return () => clearTimeout(timer)
  }, [dart])

  useEffect(() => {
    if (!follow || still()) return
    const target = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }
    let frame = 0
    let idle = 0
    const fraction = kind === 'avatar' || kind === 'dark' ? [0.5715, 0.406] : [0.631, 0.331]
    const tick = () => {
      now.x += (target.x - now.x) * 0.18
      now.y += (target.y - now.y) * 0.18
      look.current?.setAttribute('transform', `translate(${now.x.toFixed(2)} ${now.y.toFixed(2)})`)
      frame = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.05 ? requestAnimationFrame(tick) : 0
    }
    const aim = (x: number, y: number) => {
      target.x = x
      target.y = y
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const moved = (e: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box || !box.width) return
      const dx = e.clientX - (box.left + box.width * fraction[0])
      const dy = e.clientY - (box.top + box.height * fraction[1])
      const distance = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, distance / 260) / distance
      aim(dx * reach * 16, dy * reach * (dy < 0 ? 18 : 16))
      clearTimeout(idle)
      idle = window.setTimeout(() => aim(0, 0), 3500)
    }
    const left = (e: PointerEvent) => !e.relatedTarget && aim(0, 0)
    addEventListener('pointermove', moved, { passive: true })
    document.addEventListener('pointerout', left)
    return () => {
      removeEventListener('pointermove', moved)
      document.removeEventListener('pointerout', left)
      cancelAnimationFrame(frame)
      clearTimeout(idle)
    }
  }, [follow, kind])

  const shown: Mood = happy ? 'happy' : blinking ? 'closed' : (darted ?? mood)
  const { d, arc } = eyes(shown)
  const offset = glance[shown]
  const avatar = kind === 'avatar' || kind === 'dark'
  const onBlue = kind === 'avatar' || kind === 'ink'
  const front = onBlue ? '#17212D' : kind === 'dark' ? '#3CB0ED' : 'currentColor'
  const square = avatar ? '0 0 1024 1024' : '334.5 330.4 356.1 364.1'
  const ratio = avatar ? 1 : 356.1 / 364.1

  return (
    <svg
      ref={root}
      class={className ? `mascot ${className}` : 'mascot'}
      viewBox={square}
      width={size ? Math.round(size * ratio * 100) / 100 : undefined}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      <defs>
        {avatar && (
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={kind === 'dark' ? '#202C3A' : '#3CB0ED'} />
            <stop offset="1" stop-color={kind === 'dark' ? '#141C26' : '#2291D9'} />
          </linearGradient>
        )}
        <mask id={`${id}p`} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <rect width="1024" height="1024" fill="#fff" />
          <path d={bubble} fill="#000" stroke="#000" stroke-width="47" stroke-linejoin="round" />
        </mask>
        <mask id={`${id}e`} maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <rect width="1024" height="1024" fill="#fff" />
          <g ref={look}>
            {!arc && (
              <g class="mascot-glance" style={{ transform: `translate(${offset?.[0] ?? 0}px, ${offset?.[1] ?? 0}px)` }}>
                <path d={d} fill="#000" />
              </g>
            )}
          </g>
          {arc && <path d={d} fill="none" stroke="#000" stroke-width="21.51" stroke-linecap="round" stroke-linejoin="round" />}
        </mask>
      </defs>
      {avatar && <rect width="1024" height="1024" fill={`url(#${id}g)`} />}
      <g transform={avatar ? 'translate(-294.498 -293.9) scale(1.57315)' : undefined}>
        <g mask={`url(#${id}p)`}>
          <path d={bubble} transform={backTransform} fill={front} fill-opacity={onBlue ? 0.41 : 0.45} />
        </g>
        <path d={bubble} fill={front} mask={`url(#${id}e)`} />
      </g>
    </svg>
  )
}

export function Wordmark({ height }: { height: number }) {
  return (
    <svg class="wordmark" viewBox="442.5 89.78 435.24 181.54" height={height} width={Math.round(height * (435.24 / 181.54) * 100) / 100} aria-hidden="true">
      <path d={wordmark} fill="currentColor" />
    </svg>
  )
}

export function Lockup({ height = 32, live, mood }: { height?: number; live?: boolean; mood?: Mood }) {
  return (
    <span class="lockup" style={{ '--h': `${height}px` }}>
      <Mascot size={height} mood={mood} blink={live} follow={live} cheer={live} />
      <Wordmark height={Math.round(height * 0.5283 * 10) / 10} />
    </span>
  )
}

export function Loading() {
  return (
    <div class="loading" role="status" aria-label="loading">
      <Mascot size={72} blink />
    </div>
  )
}

export function Empty({ text }: { text: string }) {
  return (
    <div class="empty">
      <Mascot mood="sleepy" size={84} />
      <p>{text}</p>
    </div>
  )
}
