import type { ReactNode } from 'react'
export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) { return <span className="ui-tooltip"><span tabIndex={0}>{children}</span><span role="tooltip" className="ui-tooltip__content">{content}</span></span> }
