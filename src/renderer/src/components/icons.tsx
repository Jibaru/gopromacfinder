interface IconProps {
  size?: number
  className?: string
}

export function FolderIcon({ size = 64, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <path
        d="M6 14a4 4 0 0 1 4-4h14l6 6h24a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V14z"
        fill="#54a8f5"
      />
      <path d="M6 22h52v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V22z" fill="#74bdf9" />
    </svg>
  )
}

export function VideoIcon({ size = 64, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <rect x="8" y="14" width="48" height="36" rx="6" fill="#8e8e93" />
      <path d="M27 24l14 8-14 8V24z" fill="#fff" />
    </svg>
  )
}

export function PhotoIcon({ size = 64, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <rect x="8" y="12" width="48" height="40" rx="6" fill="#b0b0b5" />
      <circle cx="24" cy="26" r="5" fill="#fff" />
      <path d="M12 46l12-12 8 8 10-10 10 10v6a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4v-2z" fill="#e5e5ea" />
    </svg>
  )
}

export function FileIcon({ size = 64, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <path d="M14 8h24l12 12v36a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="#e5e5ea" />
      <path d="M38 8l12 12H38V8z" fill="#c7c7cc" />
    </svg>
  )
}

export function CameraDot({ connected }: { connected: boolean }) {
  return <span className={`camera-dot ${connected ? 'on' : 'off'}`} aria-hidden />
}

export function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 16 16" width={14} height={14} aria-hidden>
      <path
        d={direction === 'left' ? 'M10.5 3L5.5 8l5 5' : 'M5.5 3l5 5-5 5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GridViewIcon() {
  return (
    <svg viewBox="0 0 16 16" width={15} height={15} aria-hidden>
      <g fill="currentColor">
        <rect x="1" y="1" width="6" height="6" rx="1.2" />
        <rect x="9" y="1" width="6" height="6" rx="1.2" />
        <rect x="1" y="9" width="6" height="6" rx="1.2" />
        <rect x="9" y="9" width="6" height="6" rx="1.2" />
      </g>
    </svg>
  )
}

export function ListViewIcon() {
  return (
    <svg viewBox="0 0 16 16" width={15} height={15} aria-hidden>
      <g fill="currentColor">
        <rect x="1" y="2" width="14" height="2.4" rx="1" />
        <rect x="1" y="6.8" width="14" height="2.4" rx="1" />
        <rect x="1" y="11.6" width="14" height="2.4" rx="1" />
      </g>
    </svg>
  )
}

export function ColumnViewIcon() {
  return (
    <svg viewBox="0 0 16 16" width={15} height={15} aria-hidden>
      <g fill="currentColor">
        <rect x="1" y="2" width="4" height="12" rx="1" />
        <rect x="6" y="2" width="4" height="12" rx="1" />
        <rect x="11" y="2" width="4" height="12" rx="1" />
      </g>
    </svg>
  )
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden>
      <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
