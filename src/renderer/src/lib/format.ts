export function formatBytes(bytes: number): string {
  if (bytes === 0) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit++
  }
  return `${value.toFixed(value >= 100 || unit === 0 ? 0 : 1)} ${units[unit]}`
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit'
})

export function formatDate(ms: number): string {
  if (!ms) return '—'
  return dateFormat.format(new Date(ms))
}

export function kindLabel(kind: string): string {
  switch (kind) {
    case 'folder':
      return 'Folder'
    case 'video':
      return 'Video'
    case 'photo':
      return 'Photo'
    default:
      return 'Document'
  }
}
