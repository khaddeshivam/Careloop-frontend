import { ChevronLeft, HeartPulse, X } from 'lucide-react'
import { Tooltip } from '../ui'
import { navigation, type Role } from '../../app/config'

export function Sidebar({ role, path, collapsed, mobileOpen, onNavigate, onCollapse, onClose }: { role: Role; path: string; collapsed: boolean; mobileOpen: boolean; onNavigate: (path: string) => void; onCollapse: () => void; onClose: () => void }) {
  const items = navigation[role]
  return <><div className={`shell-overlay ${mobileOpen ? 'is-visible' : ''}`} onClick={onClose} aria-hidden="true" />
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`} aria-label="Primary navigation">
      <div className="sidebar__brand"><HeartPulse aria-hidden="true" /><span>CareLoop</span><button className="sidebar__close icon-button" onClick={onClose} aria-label="Close navigation"><X size={20} /></button></div>
      <div className="sidebar__section-label">Workspace</div>
      <nav className="sidebar__nav">{items.map((item) => { const Icon = item.icon; const link = <button key={item.path} className={`sidebar__link ${path === item.path ? 'is-active' : ''}`} aria-current={path === item.path ? 'page' : undefined} onClick={() => { onNavigate(item.path); onClose() }}><Icon size={19} aria-hidden="true" /><span>{item.label}</span></button>; return collapsed ? <Tooltip key={item.path} content={item.label}>{link}</Tooltip> : link })}</nav>
      <button className="sidebar__collapse" onClick={onCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><ChevronLeft size={18} aria-hidden="true" /><span>Collapse</span></button>
    </aside></>
}
