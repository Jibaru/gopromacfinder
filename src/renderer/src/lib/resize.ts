/** Track a horizontal drag, reporting the delta from the mousedown point. */
export function startHorizontalDrag(e: React.MouseEvent, onDelta: (dx: number) => void): void {
  e.preventDefault()
  e.stopPropagation()
  const startX = e.clientX
  const move = (ev: MouseEvent): void => onDelta(ev.clientX - startX)
  const up = (): void => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', up)
    document.body.classList.remove('resizing')
  }
  document.body.classList.add('resizing')
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}
