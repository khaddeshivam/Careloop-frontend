import { useEffect, useMemo, useState } from 'react'
import {
  Activity, CalendarDays, ChevronDown, ClipboardList, HeartPulse, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Stethoscope, Users, X,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../../features/auth/AuthContext'
import type { BackendRole } from '../../features/auth/auth.types'
import { api } from '../../lib/api'
import { PatientDirectory } from '../../features/admin/PatientDirectory'
import { DoctorDirectory } from '../../features/admin/DoctorDirectory'
import { AdminDashboard } from '../../features/admin/AdminDashboard'
import { AdminAppointments } from '../../features/admin/AdminAppointments'
import { DoctorAppointments } from '../../features/doctor/DoctorAppointments'
import { DoctorPatients } from '../../features/doctor/DoctorPatients'
import { PatientDoctors } from '../../features/patient/PatientDoctors'
import { PatientAppointments } from '../../features/patient/PatientAppointments'
import { PatientProfile } from '../../features/patient/PatientProfile'
import './authenticated-shell.css'

type Workspace = BackendRole
type NavItem = { id: string; label: string; description: string; icon: LucideIcon; endpoint?: string }

const roleMeta: Record<Workspace, { label: string; title: string; description: string }> = {
  ADMIN: { label: 'Administrator', title: 'Hospital overview', description: 'A clear view of hospital operations and the people behind every care journey.' },
  DOCTOR: { label: 'Doctor', title: 'Clinical workspace', description: 'Your assigned appointments and the patient context needed for care.' },
  PATIENT: { label: 'Patient', title: 'Your care overview', description: 'Your appointments, care team and personal health information in one place.' },
}

const navigation: Record<Workspace, NavItem[]> = {
  ADMIN: [
    { id: 'overview', label: 'Overview', description: 'Hospital workspace overview', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients', description: 'View the patient directory', icon: Users },
    { id: 'doctors', label: 'Doctors', description: 'View the doctor directory', icon: Stethoscope },
    { id: 'appointments', label: 'Appointments', description: 'View hospital appointments', icon: CalendarDays, endpoint: '/admin/appointments' },
  ],
  DOCTOR: [
    { id: 'overview', label: 'Overview', description: 'Your clinical workspace', icon: LayoutDashboard },
    { id: 'appointments', label: 'My appointments', description: 'Appointments assigned to you', icon: CalendarDays, endpoint: '/doctors/appointments' },
    { id: 'patients', label: 'My patients', description: 'Patients from your assigned appointments', icon: Users },
  ],
  PATIENT: [
    { id: 'overview', label: 'Overview', description: 'Your personal care workspace', icon: LayoutDashboard },
    { id: 'doctors', label: 'Find doctors', description: 'Browse the hospital doctor directory', icon: Stethoscope },
    { id: 'appointments', label: 'My appointments', description: 'View and manage your appointments', icon: CalendarDays },
    { id: 'profile', label: 'My profile', description: 'View and update your patient profile', icon: ClipboardList },
  ],
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const availableRoles = useMemo(() => user?.roles ?? [], [user])
  const [workspace, setWorkspace] = useState<Workspace>(() => {
    const saved = sessionStorage.getItem('careloop.workspace') as Workspace | null
    return saved && (user?.roles ?? []).includes(saved) ? saved : (user?.roles?.[0] ?? 'PATIENT')
  })
  const [activeId, setActiveId] = useState('overview')
  const [resource, setResource] = useState<unknown>(null)
  const [resourceLabel, setResourceLabel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')

  const meta = roleMeta[workspace]
  const items = navigation[workspace]
  const activeItem = items.find((item) => item.id === activeId) ?? items[0]

  useEffect(() => {
    if (!availableRoles.includes(workspace) && availableRoles[0]) setWorkspace(availableRoles[0])
  }, [availableRoles, workspace])

  useEffect(() => {
    setActiveId('overview')
    setResource(null)
    setError('')
  }, [workspace])

  async function openItem(item: NavItem) {
    setActiveId(item.id)
    setMobileOpen(false)
    setQuery('')
    setError('')
    setResource(null)
    // These admin sections own their API state and rendering; avoid a duplicate generic fetch.
    if (workspace === 'ADMIN' && ['patients', 'doctors', 'appointments'].includes(item.id)) return
    if (workspace === 'DOCTOR' && ['appointments', 'patients'].includes(item.id)) return
    if (workspace === 'PATIENT' && ['doctors', 'appointments', 'profile'].includes(item.id)) return
    if (!item.endpoint) return
    setLoading(true)
    setResourceLabel(item.label)
    try {
      setResource(await api.get<unknown>(item.endpoint))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load this information.')
    } finally {
      setLoading(false)
    }
  }

  function changeWorkspace(next: Workspace) {
    if (!availableRoles.includes(next)) return
    setWorkspace(next)
    sessionStorage.setItem('careloop.workspace', next)
  }

  const filteredItems = items.filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(query.toLowerCase()))
  const initials = (user?.username ?? 'U').slice(0, 1).toUpperCase()

  return (
    <div className="care-shell">
      {mobileOpen && <button className="care-shell__scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`care-sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="care-brand">
          <span className="care-brand__mark"><HeartPulse size={21} strokeWidth={2.3} /></span>
          <span className="care-brand__name">CareLoop</span>
          <button className="care-icon-button care-sidebar__close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={19}/></button>
        </div>

        <div className="care-sidebar__caption">WORKSPACE</div>
        <div className="care-workspace-card">
          <span className="care-workspace-card__icon"><ShieldCheck size={18}/></span>
          <span><strong>{meta.label}</strong><small>Verified account role</small></span>
          {availableRoles.length > 1 && <ChevronDown size={15} className="care-workspace-card__chevron"/>}
        </div>
        {availableRoles.length > 1 && (
          <label className="care-role-select">
            <span>Switch workspace</span>
            <select value={workspace} onChange={(event) => changeWorkspace(event.target.value as Workspace)}>
              {availableRoles.map((role) => <option key={role} value={role}>{roleMeta[role].label}</option>)}
            </select>
          </label>
        )}

        <div className="care-sidebar__caption care-sidebar__caption--nav">MENU</div>
        <label className="care-nav-search">
          <Search size={16}/>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a page" aria-label="Filter navigation"/>
          {query && <button onClick={() => setQuery('')} aria-label="Clear navigation search"><X size={14}/></button>}
        </label>
        <nav className="care-nav" aria-label="Main navigation">
          {filteredItems.map((item) => {
            const Icon = item.icon
            return (
              <button key={item.id} className={`care-nav__item ${activeId === item.id ? 'is-active' : ''}`} onClick={() => void openItem(item)} aria-current={activeId === item.id ? 'page' : undefined}>
                <Icon size={18}/><span>{item.label}</span>{activeId === item.id && <span className="care-nav__active-dot"/>}
              </button>
            )
          })}
          {filteredItems.length === 0 && <p className="care-nav__empty">No matching pages.</p>}
        </nav>

        <div className="care-sidebar__trust"><ShieldCheck size={16}/><span>Your access is protected by your account permissions.</span></div>
        <div className="care-sidebar__footer">
          <div className="care-user">
            <span className="care-avatar">{initials}</span>
            <span className="care-user__meta"><strong>{user?.username ?? 'Account'}</strong><small>{meta.label}</small></span>
          </div>
          <button className="care-signout" onClick={signOut}><LogOut size={17}/> Sign out</button>
        </div>
      </aside>

      <main className="care-main">
        <header className="care-topbar">
          <div className="care-topbar__left">
            <button className="care-icon-button care-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
            <div className="care-breadcrumb"><span>CareLoop</span><span>/</span><strong>{activeItem.label}</strong></div>
          </div>
          <div className="care-topbar__right">
            <span className="care-secure-label"><span/> Secure workspace</span>
            <div className="care-topbar__profile"><span className="care-avatar care-avatar--small">{initials}</span><span><strong>{user?.username ?? 'Account'}</strong><small>{meta.label}</small></span></div>
          </div>
        </header>

        <div className="care-page">
          <div className="care-page__heading">
            <div>
              <div className="care-eyebrow"><Activity size={14}/> {meta.label.toUpperCase()} WORKSPACE</div>
              <h1>{activeId === 'overview' ? meta.title : activeItem.label}</h1>
              <p>{activeId === 'overview' ? meta.description : activeItem.description}</p>
            </div>
            <div className="care-page__date"><CalendarDays size={16}/><span>{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date())}</span></div>
          </div>

          {workspace === 'ADMIN' && activeId === 'overview' && (
            <AdminDashboard username={user?.username ?? ''} onNavigate={(id) => {
              const target = items.find((item) => item.id === id)
              if (target) void openItem(target)
              else setActiveId(id)
            }} />
          )}

          {workspace !== 'ADMIN' && activeId === 'overview' && (
            <section className="care-overview">
              <div className="care-overview__intro">
                <div className="care-overview__symbol"><HeartPulse size={25}/></div>
                <div><h2>Welcome to CareLoop</h2><p>Your workspace is ready. Choose a section to view information securely from the hospital system.</p></div>
              </div>
              <div className="care-quick-grid">
                {items.filter((item) => item.endpoint || (workspace === 'ADMIN' && item.id === 'doctors')).map((item) => {
                  const Icon = item.icon
                  return <button className="care-quick-card" key={item.id} onClick={() => void openItem(item)}><span className="care-quick-card__icon"><Icon size={20}/></span><span><strong>{item.label}</strong><small>{item.description}</small></span><span className="care-quick-card__arrow">→</span></button>
                })}
              </div>
              <div className="care-note"><ShieldCheck size={17}/><span>Only information permitted for your authenticated role is requested. Spring Security remains responsible for enforcing access on every API call.</span></div>
            </section>
          )}

          {workspace === 'ADMIN' && activeId === 'patients' && <PatientDirectory />}
          {workspace === 'ADMIN' && activeId === 'doctors' && <DoctorDirectory />}
          {workspace === 'ADMIN' && activeId === 'appointments' && <AdminAppointments />}
          {workspace === 'DOCTOR' && activeId === 'appointments' && <DoctorAppointments />}
          {workspace === 'DOCTOR' && activeId === 'patients' && <DoctorPatients />}
          {workspace === 'PATIENT' && activeId === 'doctors' && <PatientDoctors />}
          {workspace === 'PATIENT' && activeId === 'appointments' && <PatientAppointments />}
          {workspace === 'PATIENT' && activeId === 'profile' && <PatientProfile />}

          {loading && <div className="care-state"><span className="ui-spinner"/> Loading {resourceLabel.toLowerCase()}…</div>}
          {error && <section className="care-feedback care-feedback--error" role="alert"><strong>We couldn't load this section</strong><p>{error}</p><button onClick={() => void openItem(activeItem)}>Try again</button></section>}
          {resource !== null && !loading && (
            <section className="care-data-panel">
              <div className="care-data-panel__header"><div><span className="care-eyebrow">LIVE HOSPITAL DATA</span><h2>{resourceLabel}</h2></div><span className="care-connected"><span/> API response received</span></div>
              <pre>{JSON.stringify(resource, null, 2)}</pre>
            </section>
          )}
          {!activeItem.endpoint && activeId !== 'overview' && !(workspace === 'ADMIN' && (activeId === 'patients' || activeId === 'doctors')) && !(workspace === 'DOCTOR' && (activeId === 'appointments' || activeId === 'patients')) && !(workspace === 'PATIENT' && ['doctors', 'appointments', 'profile'].includes(activeId)) && <section className="care-feedback"><strong>This section is not connected yet</strong><p>We'll enable it when the backend exposes the required endpoint. CareLoop will not show invented hospital records.</p></section>}
        </div>
      </main>
    </div>
  )
}
