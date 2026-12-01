import type { HTMLAttributes } from 'react'
export function Badge({ variant = 'neutral', className = '', ...props }: HTMLAttributes<HTMLSpanElement> & { variant?: 'neutral' | 'success' | 'warning' | 'danger' }) { return <span className={`ui-badge ui-badge--${variant} ${className}`} {...props} /> }
