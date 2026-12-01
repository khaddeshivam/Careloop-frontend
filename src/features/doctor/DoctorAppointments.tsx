import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, Clock3, RefreshCw, Search, XCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import './doctor-appointments.css'

type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
type Appointment = {
  id: number
  appointmentTime: string
  reason: string | null
  status: AppointmentStatus
  doctor?: { id: number; name: string; specialization: string; email: string }
  patient?: { id: number; name: string; gender: string | null; dateOfBirth: string | null }
}
type ViewFilter = 'ALL' | 'TODAY' | 'UPCOMING' | 'PAST'

const dateTime = (value: string) => new Date(value)
const formatDate = (value: string) => new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(dateTime(value))
const formatTime = (value: string) => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(dateTime(value))
const statusVariant = (status: AppointmentStatus) => status === 'COMPLETED' ? 'success' : status === 'CANCELLED' ? 'danger' : 'warning'

export function DoctorAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<ViewFilter>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState('')

  const loadAppointments = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const result = await api.get<Appointment[]>('/doctors/appointments')
      setAppointments(Array.isArray(result) ? result : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load your appointments.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { void loadAppointments() }, [loadAppointments])

  const filtered = useMemo(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const end = new Date(start)
    end.setDate(end.getDate() + 1)
    return appointments.filter((appointment) => {
      const when = dateTime(appointment.appointmentTime)
      const matchesView = filter === 'ALL' ||
        (filter === 'TODAY' && when >= start && when < end) ||
        (filter === 'UPCOMING' && when >= now && appointment.status === 'SCHEDULED') ||
        (filter === 'PAST' && when < now)
      const matchesStatus = statusFilter === 'ALL' || appointment.status === statusFilter
      const term = search.trim().toLowerCase()
      const matchesSearch = !term || [appointment.patient?.name, appointment.reason, String(appointment.id)]
        .some((value) => (value ?? '').toLowerCase().includes(term))
      return matchesView && matchesStatus && matchesSearch
    }).sort((a, b) => dateTime(a.appointmentTime).getTime() - dateTime(b.appointmentTime).getTime())
  }, [appointments, filter, statusFilter, search])

  async function updateStatus(appointment: Appointment, status: 'COMPLETED' | 'CANCELLED') {
    const action = status === 'COMPLETED' ? 'mark as completed' : 'cancel'
    if (!window.confirm(`Are you sure you want to ${action} appointment #${appointment.id}?`)) return
    setUpdatingId(appointment.id)
    setActionError('')
    try {
      const updated = await api.patch<Appointment>(`/doctors/appointments/${appointment.id}/status`, { status })
      setAppointments((current) => current.map((item) => item.id === appointment.id ? updated : item))
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Unable to update appointment status.')
    } finally {
      setUpdatingId(null)
    }
  }

  const todayCount = appointments.filter((item) => {
    const date = dateTime(item.appointmentTime)
    const now = new Date()
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()
  }).length
  const scheduledCount = appointments.filter((item) => item.status === 'SCHEDULED').length
  const completedCount = appointments.filter((item) => item.status === 'COMPLETED').length

  return <section className="doctor-appointments">
    <div className="doctor-appointments__intro">
      <div><span className="doctor-appointments__eyebrow">CLINICAL SCHEDULE</span><h2>Your appointments</h2><p>Review your assigned patients and update appointment outcomes.</p></div>
      <Button variant="secondary" onClick={() => void loadAppointments(true)} loading={refreshing}><RefreshCw size={15}/> Refresh</Button>
    </div>

    <div className="doctor-appointments__stats">
      <article><span className="doctor-appointments__stat-icon"><CalendarClock size={18}/></span><div><strong>{appointments.length}</strong><small>Total assigned</small></div></article>
      <article><span className="doctor-appointments__stat-icon"><Clock3 size={18}/></span><div><strong>{scheduledCount}</strong><small>Scheduled</small></div></article>
      <article><span className="doctor-appointments__stat-icon"><CheckCircle2 size={18}/></span><div><strong>{completedCount}</strong><small>Completed</small></div></article>
      <article><span className="doctor-appointments__stat-icon"><CalendarClock size={18}/></span><div><strong>{todayCount}</strong><small>Today</small></div></article>
    </div>

    <div className="doctor-appointments__toolbar">
      <div className="doctor-appointments__tabs" role="group" aria-label="Appointment date filter">
        {(['ALL', 'TODAY', 'UPCOMING', 'PAST'] as ViewFilter[]).map((value) => <button key={value} className={filter === value ? 'is-active' : ''} onClick={() => setFilter(value)}>{value === 'ALL' ? 'All' : value.charAt(0) + value.slice(1).toLowerCase()}</button>)}
      </div>
      <label className="doctor-appointments__search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient, reason or ID"/><select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}><option value="ALL">All statuses</option><option value="SCHEDULED">Scheduled</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select></label>
    </div>

    {actionError && <div className="doctor-appointments__alert" role="alert">{actionError}</div>}
    {error ? <div className="doctor-appointments__state doctor-appointments__state--error"><strong>We couldn't load your schedule</strong><p>{error}</p><Button onClick={() => void loadAppointments()}>Try again</Button></div> : loading ? <div className="doctor-appointments__state">Loading your appointments…</div> : filtered.length === 0 ? <div className="doctor-appointments__state"><CalendarClock size={25}/><strong>No appointments found</strong><p>{appointments.length === 0 ? 'Appointments assigned to you will appear here.' : 'Try changing your filters or search terms.'}</p></div> : <div className="doctor-appointments__list">
      {filtered.map((appointment) => <article className="doctor-appointment-card" key={appointment.id}>
        <div className="doctor-appointment-card__date"><strong>{new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(dateTime(appointment.appointmentTime))}</strong><span>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(dateTime(appointment.appointmentTime))}</span></div>
        <div className="doctor-appointment-card__main"><div className="doctor-appointment-card__heading"><div><strong>{appointment.patient?.name || 'Patient details unavailable'}</strong><span>Patient #{appointment.patient?.id ?? '—'} · Appointment #{appointment.id}</span></div><Badge variant={statusVariant(appointment.status)}>{appointment.status}</Badge></div>
          <div className="doctor-appointment-card__meta"><span><Clock3 size={14}/>{formatTime(appointment.appointmentTime)}</span><span>{appointment.patient?.gender || 'Gender not recorded'}</span></div>
          <p className="doctor-appointment-card__reason">{appointment.reason?.trim() || 'No reason provided'}</p>
          {appointment.status === 'SCHEDULED' && <div className="doctor-appointment-card__actions"><Button size="sm" onClick={() => void updateStatus(appointment, 'COMPLETED')} loading={updatingId === appointment.id}><CheckCircle2 size={14}/> Complete</Button><Button size="sm" variant="danger" disabled={updatingId !== null} onClick={() => void updateStatus(appointment, 'CANCELLED')}><XCircle size={14}/> Cancel</Button></div>}
        </div>
      </article>)}
    </div>}
    <div className="doctor-appointments__footnote">Patient details are returned only for appointments assigned to your authenticated doctor account. Status changes are validated by the backend.</div>
  </section>
}
