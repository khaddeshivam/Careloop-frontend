import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, Clock3, Download, Eye, RefreshCw, Search, Stethoscope, Users, X } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { api } from '../../lib/api'

type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
type Appointment = {
  id: number
  appointmentTime: string
  reason: string | null
  status: AppointmentStatus
  doctor: { id: number; name: string; specialization: string; email: string }
  patient: { id: number; name: string; gender: string | null; dateOfBirth: string | null }
}
type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

type StatusFilter = 'ALL' | AppointmentStatus
const statusLabel: Record<AppointmentStatus, string> = {
  SCHEDULED: 'Scheduled',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}
const statusVariant: Record<AppointmentStatus, 'success' | 'warning' | 'danger'> = {
  SCHEDULED: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'danger',
}
const PAGE_SIZE = 10

export function AdminAppointments() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [data, setData] = useState<PageResponse<Appointment> | null>(null)
  const [selected, setSelected] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadAppointments = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) })
      if (status !== 'ALL') params.set('status', status)
      const result = await api.get<PageResponse<Appointment>>(`/admin/appointments?${params.toString()}`)
      setData(result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load appointments.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, status])

  useEffect(() => { void loadAppointments() }, [loadAppointments])

  const filteredAppointments = useMemo(() => {
    const search = query.trim().toLowerCase()
    return (data?.content ?? []).filter((appointment) => {
      const matchesSearch = !search
        || appointment.patient?.name?.toLowerCase().includes(search)
        || appointment.doctor?.name?.toLowerCase().includes(search)
        || String(appointment.id).includes(search)
        || String(appointment.patient?.id ?? '').includes(search)
      const appointmentDate = appointment.appointmentTime?.slice(0, 10) ?? ''
      return matchesSearch && (!date || appointmentDate === date)
    })
  }, [data, query, date])

  const pageCounts = useMemo(() => ({
    scheduled: data?.content.filter((item) => item.status === 'SCHEDULED').length ?? 0,
    completed: data?.content.filter((item) => item.status === 'COMPLETED').length ?? 0,
    cancelled: data?.content.filter((item) => item.status === 'CANCELLED').length ?? 0,
  }), [data])

  function clearFilters() {
    setQuery('')
    setDate('')
    if (status !== 'ALL') setStatus('ALL')
    setPage(0)
  }

  function exportAppointments() {
    const rows = [
      ['Appointment ID', 'Patient ID', 'Patient', 'Doctor ID', 'Doctor', 'Specialization', 'Appointment time', 'Reason', 'Status'],
      ...filteredAppointments.map((item) => [item.id, item.patient?.id ?? '', item.patient?.name ?? '', item.doctor?.id ?? '', item.doctor?.name ?? '', item.doctor?.specialization ?? '', item.appointmentTime, item.reason ?? '', statusLabel[item.status] ?? item.status]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `careloop-appointments-page-${page + 1}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-appointments">
      <div className="admin-appointments__intro">
        <div><h2>Appointment management</h2><p>Review hospital appointments, assigned doctors and patient details.</p></div>
        <div className="admin-appointments__actions">
          <Button variant="secondary" onClick={() => void loadAppointments(true)} disabled={loading || refreshing}><RefreshCw size={16} /> {refreshing ? 'Refreshing…' : 'Refresh'}</Button>
          <Button variant="secondary" onClick={exportAppointments} disabled={!filteredAppointments.length}><Download size={16} /> Export page</Button>
        </div>
      </div>

      <section className="admin-appointments__stats" aria-label="Appointment status on this page">
        <Card className="admin-appointment-stat"><span className="admin-appointment-stat__icon tone-blue"><CalendarDays size={18} /></span><div><span>Total appointments</span><strong>{data?.totalElements ?? (loading ? '—' : 0)}</strong></div></Card>
        <Card className="admin-appointment-stat"><span className="admin-appointment-stat__icon tone-amber"><Clock3 size={18} /></span><div><span>Scheduled · this page</span><strong>{pageCounts.scheduled}</strong></div></Card>
        <Card className="admin-appointment-stat"><span className="admin-appointment-stat__icon tone-green"><Users size={18} /></span><div><span>Completed · this page</span><strong>{pageCounts.completed}</strong></div></Card>
        <Card className="admin-appointment-stat"><span className="admin-appointment-stat__icon tone-purple"><Stethoscope size={18} /></span><div><span>Cancelled · this page</span><strong>{pageCounts.cancelled}</strong></div></Card>
      </section>

      <Card className="admin-panel admin-appointments__directory">
        <div className="admin-panel__heading">
          <div><h3>All appointments</h3><p>{data ? `${data.totalElements} records · page ${data.totalPages ? data.page + 1 : 0} of ${data.totalPages}` : 'Loading hospital records…'}</p></div>
          <Badge variant="success">Live hospital data</Badge>
        </div>
        <div className="admin-appointments__filters">
          <label className="admin-appointments__search"><Search size={17} /><input aria-label="Search current page" placeholder="Search patient, doctor or ID on this page" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter appointments by status" value={status} onChange={(event) => { setStatus(event.target.value as StatusFilter); setPage(0) }}>
            <option value="ALL">All statuses</option><option value="SCHEDULED">Scheduled</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
          </select>
          <input className="admin-appointments__date" aria-label="Filter current page by appointment date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <button className="admin-appointments__clear" onClick={clearFilters}><X size={14} /> Clear</button>
        </div>

        {error && <div className="care-feedback care-feedback--error" role="alert"><strong>We couldn't load appointments</strong><p>{error}</p><button onClick={() => void loadAppointments()}>Try again</button></div>}
        {loading && <div className="care-state"><span className="ui-spinner" /> Loading appointments…</div>}
        {!loading && !error && (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table admin-appointments__table">
                <thead><tr><th>Appointment</th><th>Patient</th><th>Doctor</th><th>Date &amp; time</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {filteredAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td><strong>APT-{appointment.id}</strong><small className="admin-table__subtext">{appointment.reason || 'No reason provided'}</small></td>
                      <td><div className="admin-person"><span className="admin-person__avatar">{initials(appointment.patient?.name)}</span><span><strong>{appointment.patient?.name || 'Patient name unavailable'}</strong><small>PT-{appointment.patient?.id ?? '—'}</small></span></div></td>
                      <td><strong className="admin-doctor-name">{appointment.doctor?.name || 'Doctor unavailable'}</strong><small className="admin-table__subtext">{appointment.doctor?.specialization || 'Specialization not recorded'}</small></td>
                      <td><span className="admin-appointments__datetime">{formatDate(appointment.appointmentTime)}<small>{formatTime(appointment.appointmentTime)}</small></span></td>
                      <td><Badge variant={statusVariant[appointment.status]}>{statusLabel[appointment.status] ?? appointment.status}</Badge></td>
                      <td><button className="admin-appointments__view" onClick={() => setSelected(appointment)} aria-label={`View appointment ${appointment.id}`}><Eye size={16} /> View</button></td>
                    </tr>
                  ))}
                  {filteredAppointments.length === 0 && <tr><td colSpan={6} className="admin-empty">{data?.content.length ? 'No appointments on this page match your search or date.' : 'No appointments found for this status.'}</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="admin-appointments__pagination">
              <span>Showing {data?.content.length ? data.page * data.size + 1 : 0}–{Math.min((data?.page ?? 0) * (data?.size ?? PAGE_SIZE) + (data?.content.length ?? 0), data?.totalElements ?? 0)} of {data?.totalElements ?? 0}</span>
              <div><Button variant="secondary" disabled={!data || data.page <= 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Previous</Button><Button variant="secondary" disabled={!data || data.page + 1 >= data.totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button></div>
            </div>
          </>
        )}
      </Card>

      {selected && (
        <div className="admin-patient-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
          <section className="admin-patient-modal admin-appointment-modal" role="dialog" aria-modal="true" aria-labelledby="appointment-detail-title">
            <div className="admin-patient-modal__header"><div><p>Appointment details</p><h3 id="appointment-detail-title">APT-{selected.id}</h3><span>{selected.patient?.name || 'Patient details unavailable'}</span></div><button onClick={() => setSelected(null)} aria-label="Close appointment details"><X size={19} /></button></div>
            <div className="admin-patient-modal__details">
              <Detail label="Patient ID" value={String(selected.patient?.id ?? 'Not available')} />
              <Detail label="Patient" value={selected.patient?.name || 'Not recorded'} />
              <Detail label="Gender" value={selected.patient?.gender || 'Not recorded'} />
              <Detail label="Date of birth" value={selected.patient?.dateOfBirth ? formatDateOnly(selected.patient.dateOfBirth) : 'Not recorded'} />
              <Detail label="Doctor" value={selected.doctor?.name || 'Not recorded'} />
              <Detail label="Specialization" value={selected.doctor?.specialization || 'Not recorded'} />
              <Detail label="Date" value={formatDate(selected.appointmentTime)} />
              <Detail label="Time" value={formatTime(selected.appointmentTime)} />
              <Detail label="Reason" value={selected.reason || 'Not provided'} />
              <Detail label="Status" value={statusLabel[selected.status] ?? selected.status} />
            </div>
            <p className="admin-patient-modal__note">Appointment details are read from the hospital record. Status changes are not available in the current Admin API.</p>
            <div className="admin-patient-modal__footer"><Button variant="secondary" onClick={() => setSelected(null)}>Close details</Button></div>
          </section>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) { return <div><span>{label}</span><strong>{value}</strong></div> }
function initials(name?: string | null) { return name?.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '—' }
function formatDate(value?: string | null) { if (!value) return 'Date unavailable'; const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
function formatDateOnly(value: string) { return formatDate(`${value}T00:00:00`) }
function formatTime(value?: string | null) { if (!value) return 'Time unavailable'; const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Time unavailable' : date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }
