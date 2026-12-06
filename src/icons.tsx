const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' } as const

export const MenuIcon = () => (
  <svg {...base}>
    <path d="M4 6.5h16M4 12h16M4 17.5h16" />
  </svg>
)

export const SearchIcon = () => (
  <svg {...base}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </svg>
)

export const BackIcon = () => (
  <svg {...base}>
    <path d="M20 12H5m6-6.5L4.5 12l6.5 6.5" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)

export const DownIcon = () => (
  <svg {...base}>
    <path d="m6 9.5 6 6 6-6" />
  </svg>
)

export const MoonIcon = () => (
  <svg {...base}>
    <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
  </svg>
)

export const WindowIcon = () => (
  <svg {...base}>
    <rect x="3.5" y="5" width="17" height="14" rx="2" />
    <path d="M3.5 9h17" />
  </svg>
)

export const CodeIcon = () => (
  <svg {...base}>
    <path d="m8.5 7-5 5 5 5m7-10 5 5-5 5" />
  </svg>
)

export const IssueIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5v5.5m0 3.2v.1" />
  </svg>
)

export const PhoneIcon = () => (
  <svg {...base}>
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.2" />
    <path d="M10.5 18h3" />
  </svg>
)

export const QuestionIcon = () => (
  <svg {...base}>
    <path d="M12 20.5a8.5 8.5 0 1 0-7.4-4.3L3.5 20.5l4.3-1.1a8.5 8.5 0 0 0 4.2 1.1Z" />
    <path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4m0 2.6v.1" />
  </svg>
)

export const BrandIcon = () => (
  <svg {...base}>
    <path d="M7.6 16.9a7.5 7.5 0 1 1 3.1 2.6c-1.7.8-3.6 1.3-5.7 1.2.9-1 2.2-2.4 2.6-3.8Z" />
    <path d="M11.4 10.2v2.4m3.6-2.4v2.4" />
  </svg>
)
