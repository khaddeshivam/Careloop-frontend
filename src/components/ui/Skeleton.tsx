import type { CSSProperties, HTMLAttributes } from 'react'
export function Skeleton({ width = '100%', height = '1rem', className = '', style, ...props }: HTMLAttributes<HTMLSpanElement> & { width?: CSSProperties['width']; height?: CSSProperties['height'] }) { return <span aria-hidden="true" className={`ui-skeleton ${className}`} style={{ width, height, ...style }} {...props} /> }
