import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Button } from './Button'
export function Dialog({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = ref.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); if (!open && dialog.open) dialog.close() }, [open])
  return <dialog ref={ref} className="ui-dialog" aria-labelledby="dialog-title" onClose={onClose}><div className="ui-dialog__content"><h2 id="dialog-title" className="ui-dialog__title">{title}</h2>{children}<div className="ui-dialog__actions"><Button variant="secondary" onClick={onClose}>Close</Button></div></div></dialog>
}
