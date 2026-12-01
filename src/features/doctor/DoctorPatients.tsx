import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, RefreshCw, Search, UserRound, Users } from 'lucide-react'
import { api } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import './doctor-patients.css'

type Status = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
type Appointment = {
  id: number
  appointmentTime: string
  reason: string | null
  status: Status
  patient?: { id: number; name: string; gender: string | null; dateOfBirth: string | null }
}
type PatientRecord = {
  id: number
  name: string
  gender: string | null
  dateOfBirth: string | null
  appointments: Appointment[]
}

const dateLabel = (value: string) => new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
const statusVariant = (status: Status) => status === 'COMPLETED' ? 'success' : status === 'CANCELLED' ? 'danger' : 'warning'

export function DoctorPatients() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  async function load(quiet = false) {
    quiet ? setRefreshing(true) : setLoading(true)
    setError('')
    try {
      const result = await api.get<Appointment[]>('/doctors/appointments')
      setAppointments(Array.isArray(result) ? result : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load your assigned patients.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { void load() }, [])

  const patients = useMemo(() => {
    const byId = new Map<number, PatientRecord>()
    appointments.forEach((appointment) => {
      const patient = appointment.patient
      if (!patient) return
      const existing = byId.get(patient.id)
      if (existing) existing.appointments.push(appointment)
      else byId.set(patient.id, { ...patient, appointments: [appointment] })
    })
    return [...byId.values()].map((patient) => ({
      ...patient,
      appointments: patient.appointments.sort((a, b) => new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()),
    })).sort((a, b) => a.name.localeCompare(b.name))
  }, [appointments])

  const filtered = patients.filter((patient) => `${patient.name} ${patient.id}`.toLowerCase().includes(search.trim().toLowerCase()))
  const selected = patients.find((patient) => patient.id === selectedId) ?? null

  return <section className="doctor-patients">
    <div className="doctor-patients__intro">
      <div><span className="doctor-patients__eyebrow">YOUR CLINICAL PANEL</span><h2>Assigned patients</h2><p>Patients are listed from appointments assigned to your authenticated doctor account.</p></div>
      <Button variant="secondary" onClick={() => void load(true)} loading={refreshing}><RefreshCw size={15}/> Refresh</Button>
    </div>

    <div className="doctor-patients__summary"><span><Users size={18}/></span><div><strong>{patients.length}</strong><small>Unique assigned patients</small></div><span className="doctor-patients__summary-note">Based on your appointment history</span></div>

    {error ? <div className="doctor-patients__state doctor-patients__state--error"><strong>We couldn't load assigned patients</strong><p>{error}</p><Button onClick={() => void load()}>Try again</Button></div> : loading ? <div className="doctor-patients__state">Loading assigned patients…</div> : patients.length === 0 ? <div className="doctor-patients__state"><UserRound size={25}/><strong>No assigned patients yet</strong><p>Patients will appear here when an appointment is assigned to you.</p></div> : <div className="doctor-patients__layout">
      <div className="doctor-patients__directory">
        <label className="doctor-patients__search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient name or ID"/></label>
        <div className="doctor-patients__list">
          {filtered.map((patient) => <button key={patient.id} className={`doctor-patient-row ${selectedId === patient.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(patient.id)}>
            <span className="doctor-patient-row__avatar">{patient.name.trim().charAt(0).toUpperCase() || 'P'}</span>
            <span className="doctor-patient-row__identity"><strong>{patient.name || 'Name not recorded'}</strong><small>Patient #{patient.id}</small></span>
            <span className="doctor-patient-row__count">{patient.appointments.length} visit{patient.appointments.length === 1 ? '' : 's'}</span>
          </button>)}
          {filtered.length === 0 && <p className="doctor-patients__no-results">No patients match that search.</p>}
        </div>
      </div>

      <div className="doctor-patients__detail">
        {selected ? <>
          <div className="doctor-patients__profile-head"><span className="doctor-patients__profile-avatar"><UserRound size={23}/></span><div><span className="doctor-patients__eyebrow">PATIENT SUMMARY</span><h3>{selected.name || 'Name not recorded'}</h3><p>Patient #{selected.id}</p></div></div>
          <div className="doctor-patients__facts"><div><small>Gender</small><strong>{selected.gender || 'Not recorded'}</strong></div><div><small>Date of birth</small><strong>{selected.dateOfBirth ? dateLabel(selected.dateOfBirth) : 'Not recorded'}</strong></div><div><small>Appointments</small><strong>{selected.appointments.length}</strong></div></div>
          <div className="doctor-patients__history-title"><h4>Appointment history</h4><span>{selected.appointments.length} records</span></div>
          <div className="doctor-patients__history">{selected.appointments.map((appointment) => <article key={appointment.id}>
            <span className="doctor-patients__history-icon"><CalendarDays size={16}/></span>
            <div className="doctor-patients__history-main"><strong>{dateLabel(appointment.appointmentTime)}</strong><small>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(appointment.appointmentTime))} · Appointment #{appointment.id}</small>{appointment.reason?.trim() && <p>{appointment.reason}</p>}</div>
            <Badge variant={statusVariant(appointment.status)}>{appointment.status}</Badge>
          </article>)}</div>
        </> : <div className="doctor-patients__select-state"><UserRound size={27}/><strong>Select a patient</strong><p>Choose a patient from your assigned list to review their available summary and appointment history.</p></div>}
      </div>
    </div>}
    <p className="doctor-patients__privacy">This view uses only the patient summary returned with your own appointments. Full patient profiles and contact details are not exposed by the current doctor API.</p>
  </section>
}
