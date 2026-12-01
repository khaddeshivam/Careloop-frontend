import { useEffect, useRef } from 'react'
export function useDismissible<T extends HTMLElement>(open: boolean, dismiss: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss() }
    const onPointer = (event: MouseEvent) => { if (ref.current && !ref.current.contains(event.target as Node)) dismiss() }
    document.addEventListener('keydown', onKey); document.addEventListener('mousedown', onPointer)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onPointer) }
  }, [open, dismiss])
  return ref
}
