import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertCircle, CalendarCheck, CheckCircle2, Clock3, HeartPulse,
  RefreshCw, Stethoscope, Users, XCircle,
} from 'lucide-react'
import { Card, Skeleton } from '../../components/ui'
import { api } from '../../lib/api'
import './admin-dashboard.css'

type BloodGroupCount = { bloodGroupType: string; count: number }
type AdminStats = {
  totalPatients: number
  totalDoctors: number
  appointmentsByStatus: Record<string, number>
  bloodGroups: BloodGroupCount[]
}

const numberFormat = new Intl.NumberFormat()
const statusMeta = [
  { key: 'SCHEDULED', label: 'Scheduled', icon: Clock3, tone: 'scheduled' },
  { key: 'COMPLETED', label: 'Completed', icon: CheckCircle2, tone: 'completed' },
  { key: 'CANCELLED', label: 'Cancelled', icon: XCircle, tone: 'cancelled' },
] as const

export function AdminDashboard({ onNavigate, username }: { onNavigate: (path: string) => void; username: string }) {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStats = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.get<AdminStats>('/admin/stats')
      setStats({
        totalPatients: Number(result.totalPatients ?? 0),
        totalDoctors: Number(result.totalDoctors ?? 0),
        appointmentsByStatus: result.appointmentsByStatus ?? {},
        bloodGroups: Array.isArray(result.bloodGroups) ? result.bloodGroups : [],
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load hospital statistics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadStats() }, [loadStats])

  const appointmentTotal = useMemo(
    () => Object.values(stats?.appointmentsByStatus ?? {}).reduce((total, count) => total + Number(count || 0), 0),
    [stats],
  )
  const scheduled = Number(stats?.appointmentsByStatus?.SCHEDULED ?? 0)
  const completed = Number(stats?.appointmentsByStatus?.COMPLETED ?? 0)
  const cancelled = Number(stats?.appointmentsByStatus?.CANCELLED ?? 0)
  const bloodGroupTotal = (stats?.bloodGroups ?? []).reduce((total, item) => total + Number(item.count || 0), 0)
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard__hero">
        <div className="admin-dashboard__hero-copy">
          <span className="admin-dashboard__eyebrow"><HeartPulse size={15} /> CARELOOP · HOSPITAL OPERATIONS</span>
          <h2>{greeting}{username ? `, ${username}` : ''}</h2>
          <p>Your hospital overview, based on the latest data available from the system.</p>
        </div>
        <button className="admin-dashboard__refresh" onClick={() => void loadStats()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'is-spinning' : ''} /> Refresh data
        </button>
      </section>

      {error && (
        <section className="admin-dashboard__error" role="alert">
          <AlertCircle size={19} />
          <div><strong>Dashboard data couldn't be loaded</strong><p>{error}</p></div>
          <button onClick={() => void loadStats()}>Try again</button>
        </section>
      )}

      <section className="admin-dashboard__metrics" aria-label="Hospital statistics" aria-busy={loading}>
        <MetricCard label="Registered patients" value={stats?.totalPatients} loading={loading} icon={Users} tone="teal" detail="Patient records in the system" />
        <MetricCard label="Registered doctors" value={stats?.totalDoctors} loading={loading} icon={Stethoscope} tone="blue" detail="Doctor records in the system" />
        <MetricCard label="Total appointments" value={appointmentTotal} loading={loading} icon={CalendarCheck} tone="violet" detail="Across all recorded statuses" />
        <MetricCard label="Scheduled appointments" value={scheduled} loading={loading} icon={Clock3} tone="amber" detail="Currently marked scheduled" />
      </section>

      <section className="admin-dashboard__content-grid">
        <Card className="admin-dashboard__panel">
          <div className="admin-dashboard__panel-heading">
            <div><span className="admin-dashboard__section-label">APPOINTMENT OVERVIEW</span><h3>Appointment status</h3><p>Distribution across the statuses returned by the hospital API</p></div>
            <span className="admin-dashboard__panel-icon"><Activity size={18}/></span>
          </div>
          {loading ? <div className="admin-dashboard__status-skeleton"><Skeleton height="2.25rem"/><Skeleton height="2.25rem"/><Skeleton height="2.25rem"/></div> : !stats ? <EmptyPanel message="Appointment statistics are unavailable."/> : (
            <div className="admin-dashboard__status-list">
              {statusMeta.map(({ key, label, icon: Icon, tone }) => {
                const count = Number(stats.appointmentsByStatus[key] ?? 0)
                const percent = appointmentTotal ? Math.round(count / appointmentTotal * 100) : 0
                return <div className="admin-dashboard__status-item" key={key}>
                  <div className="admin-dashboard__status-top"><span className={`admin-dashboard__status-icon is-${tone}`}><Icon size={16}/></span><strong>{label}</strong><b>{numberFormat.format(count)}</b><small>{percent}%</small></div>
                  <div className="admin-dashboard__bar"><span className={`is-${tone}`} style={{ width: `${percent}%` }}/></div>
                </div>
              })}
              {appointmentTotal === 0 && <p className="admin-dashboard__muted-note">No appointments have been recorded yet.</p>}
            </div>
          )}
          <div className="admin-dashboard__panel-footnote">{numberFormat.format(appointmentTotal)} appointments recorded in total</div>
        </Card>

        <Card className="admin-dashboard__panel">
          <div className="admin-dashboard__panel-heading">
            <div><span className="admin-dashboard__section-label">PATIENT DEMOGRAPHICS</span><h3>Blood group distribution</h3><p>Counts grouped by patient blood group</p></div>
            <span className="admin-dashboard__panel-icon"><HeartPulse size={18}/></span>
          </div>
          {loading ? <div className="admin-dashboard__blood-skeleton"><Skeleton height="8rem"/><Skeleton height="1.5rem"/></div> : !stats ? <EmptyPanel message="Blood group statistics are unavailable."/> : stats.bloodGroups.length === 0 ? <EmptyPanel message="No blood group information is available yet."/> : (
            <div className="admin-dashboard__blood-groups">
              <div className="admin-dashboard__blood-total"><strong>{numberFormat.format(bloodGroupTotal)}</strong><span>patients with a recorded blood group</span></div>
              <div className="admin-dashboard__blood-list">
                {stats.bloodGroups.map((item, index) => {
                  // The API can return a null bloodGroupType for records without a value.
                  // Keep those records visible instead of crashing the entire dashboard.
                  const bloodGroup = typeof item?.bloodGroupType === 'string' ? item.bloodGroupType : null
                  const label = bloodGroup
                    ? bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '−')
                    : 'Not recorded'
                  const count = Number(item?.count ?? 0)
                  const percentage = bloodGroupTotal ? Math.round(count / bloodGroupTotal * 100) : 0
                  return <div className="admin-dashboard__blood-item" key={`${bloodGroup ?? 'unknown'}-${index}`}><span>{label}</span><div className="admin-dashboard__blood-track"><i style={{ width: `${percentage}%` }}/></div><strong>{numberFormat.format(count)}</strong></div>
                })}
              </div>
            </div>
          )}
          <div className="admin-dashboard__panel-footnote">Based on recorded patient profiles; missing values are not included.</div>
        </Card>
      </section>

      <section className="admin-dashboard__lower-grid">
        <Card className="admin-dashboard__summary-card">
          <div><span className="admin-dashboard__section-label">SYSTEM SNAPSHOT</span><h3>Appointment outcomes</h3><p>Current totals from the statistics endpoint</p></div>
          <div className="admin-dashboard__outcome-row"><span>Completed</span><strong>{loading ? '—' : numberFormat.format(completed)}</strong></div>
          <div className="admin-dashboard__outcome-row"><span>Cancelled</span><strong>{loading ? '—' : numberFormat.format(cancelled)}</strong></div>
          <div className="admin-dashboard__outcome-row"><span>Scheduled</span><strong>{loading ? '—' : numberFormat.format(scheduled)}</strong></div>
        </Card>
        <Card className="admin-dashboard__summary-card admin-dashboard__actions-card">
          <div><span className="admin-dashboard__section-label">QUICK ACCESS</span><h3>Manage your hospital</h3><p>Go directly to a directory or operational area.</p></div>
          <div className="admin-dashboard__quick-links">
            <button onClick={() => onNavigate('patients')}><Users size={17}/> Patient directory <span>→</span></button>
            <button onClick={() => onNavigate('doctors')}><Stethoscope size={17}/> Doctor directory <span>→</span></button>
            <button onClick={() => onNavigate('appointments')}><CalendarCheck size={17}/> Appointments <span>→</span></button>
          </div>
        </Card>
      </section>
      <p className="admin-dashboard__data-note">Statistics are fetched from the hospital backend. Values reflect the latest successful response, not a live event stream.</p>
    </div>
  )
}

function MetricCard({ label, value, loading, icon: Icon, tone, detail }: { label: string; value?: number; loading: boolean; icon: typeof Users; tone: string; detail: string }) {
  return <Card className="admin-dashboard__metric"><div className={`admin-dashboard__metric-icon is-${tone}`}><Icon size={19}/></div><span>{label}</span>{loading ? <Skeleton height="2rem" width="5rem"/> : <strong>{numberFormat.format(value ?? 0)}</strong>}<small>{detail}</small></Card>
}

function EmptyPanel({ message }: { message: string }) {
  return <div className="admin-dashboard__empty"><HeartPulse size={22}/><p>{message}</p></div>
}
