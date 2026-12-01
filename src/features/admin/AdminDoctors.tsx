import { useMemo, useState } from 'react'
import { Activity, CalendarDays, Download, Eye, Mail, Search, Stethoscope, Users, X } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'

type Doctor = {
  id: number
  name: string
  specialization: string
  email: string
  availability: 'Available' | 'In consultation' | 'Off duty'
  appointmentsToday: number
}

// Synthetic directory entries for the frontend demo. The current backend does not
// expose a GET /admin/doctors endpoint, so these are deliberately not presented as live data.
const demoDoctors: Doctor[] = [
  { id: 3101, name: 'Dr. Arjun Mehta', specialization: 'Cardiology', email: 'arjun.mehta@medicore.demo', availability: 'Available', appointmentsToday: 8 },
  { id: 3102, name: 'Dr. Priya Sharma', specialization: 'Neurology', email: 'priya.sharma@medicore.demo', availability: 'In consultation', appointmentsToday: 6 },
  { id: 3103, name: 'Dr. Daniel Kim', specialization: 'Orthopedics', email: 'daniel.kim@medicore.demo', availability: 'Available', appointmentsToday: 5 },
  { id: 3104, name: 'Dr. Aisha Khan', specialization: 'Dermatology', email: 'aisha.khan@medicore.demo', availability: 'Off duty', appointmentsToday: 0 },
  { id: 3105, name: 'Dr. Ethan Wilson', specialization: 'Pediatrics', email: 'ethan.wilson@medicore.demo', availability: 'Available', appointmentsToday: 7 },
  { id: 3106, name: 'Dr. Sofia Martinez', specialization: 'General Medicine', email: 'sofia.martinez@medicore.demo', availability: 'In consultation', appointmentsToday: 4 },
  { id: 3107, name: 'Dr. Noah Patel', specialization: 'Cardiology', email: 'noah.patel@medicore.demo', availability: 'Available', appointmentsToday: 3 },
  { id: 3108, name: 'Dr. Mia Chen', specialization: 'Gynecology', email: 'mia.chen@medicore.demo', availability: 'Off duty', appointmentsToday: 0 },
]

const availabilityVariant: Record<Doctor['availability'], 'success' | 'warning' | 'neutral'> = {
  Available: 'success',
  'In consultation': 'warning',
  'Off duty': 'neutral',
}

export function AdminDoctors() {
  const [query, setQuery] = useState('')
  const [specialization, setSpecialization] = useState('All specializations')
  const [availability, setAvailability] = useState('All availability')
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)

  const specializations = useMemo(
    () => [...new Set(demoDoctors.map((doctor) => doctor.specialization))].sort(),
    [],
  )

  const filteredDoctors = useMemo(() => demoDoctors.filter((doctor) => {
    const normalizedQuery = query.trim().toLowerCase()
    const matchesSearch = !normalizedQuery
      || doctor.name.toLowerCase().includes(normalizedQuery)
      || String(doctor.id).includes(normalizedQuery)
      || doctor.email.toLowerCase().includes(normalizedQuery)
    const matchesSpecialization = specialization === 'All specializations' || doctor.specialization === specialization
    const matchesAvailability = availability === 'All availability' || doctor.availability === availability
    return matchesSearch && matchesSpecialization && matchesAvailability
  }), [query, specialization, availability])

  const availableCount = demoDoctors.filter((doctor) => doctor.availability === 'Available').length
  const activeToday = demoDoctors.filter((doctor) => doctor.appointmentsToday > 0).length
  const totalAppointments = demoDoctors.reduce((total, doctor) => total + doctor.appointmentsToday, 0)

  function exportDoctors() {
    const rows = [
      ['Doctor ID', 'Name', 'Specialization', 'Email', 'Availability', "Today's appointments"],
      ...filteredDoctors.map((doctor) => [doctor.id, doctor.name, doctor.specialization, doctor.email, doctor.availability, doctor.appointmentsToday]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'medicore-doctors-demo.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function clearFilters() {
    setQuery('')
    setSpecialization('All specializations')
    setAvailability('All availability')
  }

  return (
    <div className="admin-doctors">
      <div className="admin-doctors__intro">
        <div>
          <h2>Care team directory</h2>
          <p>Review provider profiles, specializations and illustrative daily workload.</p>
        </div>
        <Button variant="secondary" onClick={exportDoctors}><Download size={16} /> Export CSV</Button>
      </div>

      <section className="admin-doctors__stats" aria-label="Care team summary">
        <Card className="admin-doctor-stat"><span className="admin-doctor-stat__icon tone-blue"><Stethoscope size={18} /></span><div><span>Total demo doctors</span><strong>{demoDoctors.length}</strong></div></Card>
        <Card className="admin-doctor-stat"><span className="admin-doctor-stat__icon tone-green"><Activity size={18} /></span><div><span>Available now</span><strong>{availableCount}</strong></div></Card>
        <Card className="admin-doctor-stat"><span className="admin-doctor-stat__icon tone-purple"><CalendarDays size={18} /></span><div><span>Appointments today</span><strong>{totalAppointments}</strong></div></Card>
        <Card className="admin-doctor-stat"><span className="admin-doctor-stat__icon tone-orange"><Users size={18} /></span><div><span>Active today</span><strong>{activeToday}</strong></div></Card>
      </section>

      <Card className="admin-panel admin-doctors__directory">
        <div className="admin-panel__heading">
          <div><h3>All doctors</h3><p>{filteredDoctors.length} matching providers in this demo dataset</p></div>
          <Badge variant="neutral">Demo data</Badge>
        </div>
        <div className="admin-doctors__filters">
          <label className="admin-doctors__search"><Search size={17} /><input aria-label="Search doctors" placeholder="Search by name, ID or email" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <select aria-label="Filter by specialization" value={specialization} onChange={(event) => setSpecialization(event.target.value)}>
            <option>All specializations</option>
            {specializations.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Filter by availability" value={availability} onChange={(event) => setAvailability(event.target.value)}>
            <option>All availability</option><option>Available</option><option>In consultation</option><option>Off duty</option>
          </select>
          <button className="admin-doctors__clear" onClick={clearFilters}><X size={14} /> Clear</button>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-doctors__table">
            <thead><tr><th>Doctor</th><th>Specialization</th><th>Availability</th><th>Appointments today</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {filteredDoctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>
                    <div className="admin-person">
                      <span className="admin-person__avatar">{doctor.name.replace('Dr. ', '').split(' ').map((part) => part[0]).join('')}</span>
                      <span><strong>{doctor.name}</strong><small>DR-{doctor.id}</small></span>
                    </div>
                  </td>
                  <td>{doctor.specialization}</td>
                  <td><Badge variant={availabilityVariant[doctor.availability]}>{doctor.availability}</Badge></td>
                  <td>{doctor.appointmentsToday}</td>
                  <td><button className="admin-doctors__view" onClick={() => setSelectedDoctor(doctor)} aria-label={`View ${doctor.name}`}><Eye size={16} /> View</button></td>
                </tr>
              ))}
              {filteredDoctors.length === 0 && <tr><td colSpan={5} className="admin-empty">No doctors match your search. Try changing the filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="admin-doctors__integration-note">
        <div className="admin-doctors__integration-icon"><Stethoscope size={19} /></div>
        <div>
          <h3>Doctor onboarding is not connected yet</h3>
          <p>The backend has an onboarding service requiring <code>userId</code>, <code>name</code> and <code>specialization</code>, but its current controller exposes it as <code>GET /admin/onBoardNewDoctor</code> with a request body. We should correct this to a POST endpoint and add a doctor-list endpoint before enabling real onboarding in this screen.</p>
        </div>
      </Card>

      <p className="admin-dashboard__disclaimer">Demo workspace · Provider profiles and workload figures are synthetic and are not connected to the backend.</p>

      {selectedDoctor && (
        <div className="admin-patient-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDoctor(null) }}>
          <section className="admin-patient-modal admin-doctor-modal" role="dialog" aria-modal="true" aria-labelledby="doctor-detail-title">
            <div className="admin-patient-modal__header">
              <div><p>Provider profile</p><h3 id="doctor-detail-title">{selectedDoctor.name}</h3><span>DR-{selectedDoctor.id}</span></div>
              <button onClick={() => setSelectedDoctor(null)} aria-label="Close doctor details"><X size={19} /></button>
            </div>
            <div className="admin-patient-modal__details">
              <Detail label="Specialization" value={selectedDoctor.specialization} />
              <Detail label="Availability" value={selectedDoctor.availability} />
              <Detail label="Appointments today" value={String(selectedDoctor.appointmentsToday)} />
              <Detail label="Email" value={selectedDoctor.email} />
            </div>
            <div className="admin-doctor-modal__email"><Mail size={15} /><span>{selectedDoctor.email}</span></div>
            <div className="admin-patient-modal__footer"><Button variant="secondary" onClick={() => setSelectedDoctor(null)}>Close profile</Button></div>
          </section>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><span>{label}</span><strong>{value}</strong></div>
}
