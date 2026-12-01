import { useMemo, useState } from 'react'
import { Download, Eye, Search, Users, UserRound, Droplets, CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'

type BloodGroup = 'A_POSITIVE' | 'A_NEGATIVE' | 'B_POSITIVE' | 'B_NEGATIVE' | 'AB_POSITIVE' | 'AB_NEGATIVE' | 'O_POSITIVE' | 'O_NEGATIVE'
type Patient = { id: number; name: string; gender: string; birthDate: string; bloodGroup: BloodGroup }

// Synthetic records for the frontend demo. The shape mirrors PatientResponseDto.
const demoPatients: Patient[] = [
  { id: 20481, name: 'Ava Thompson', gender: 'Female', birthDate: '1992-04-18', bloodGroup: 'A_POSITIVE' },
  { id: 20473, name: 'Marcus Chen', gender: 'Male', birthDate: '1987-09-02', bloodGroup: 'O_POSITIVE' },
  { id: 20469, name: 'Sophia Williams', gender: 'Female', birthDate: '1998-12-11', bloodGroup: 'B_POSITIVE' },
  { id: 20462, name: 'Noah Patel', gender: 'Male', birthDate: '1979-06-24', bloodGroup: 'AB_POSITIVE' },
  { id: 20458, name: 'Isabella Garcia', gender: 'Female', birthDate: '2001-02-07', bloodGroup: 'O_NEGATIVE' },
  { id: 20451, name: 'Ethan Brooks', gender: 'Male', birthDate: '1990-11-30', bloodGroup: 'A_NEGATIVE' },
  { id: 20445, name: 'Mia Robinson', gender: 'Female', birthDate: '1984-03-15', bloodGroup: 'B_NEGATIVE' },
  { id: 20439, name: 'Liam Wilson', gender: 'Male', birthDate: '1995-07-09', bloodGroup: 'AB_NEGATIVE' },
  { id: 20431, name: 'Olivia Carter', gender: 'Female', birthDate: '1972-01-21', bloodGroup: 'A_POSITIVE' },
  { id: 20424, name: 'James Miller', gender: 'Male', birthDate: '1968-05-13', bloodGroup: 'O_POSITIVE' },
]

const bloodGroupLabel: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+', A_NEGATIVE: 'A-', B_POSITIVE: 'B+', B_NEGATIVE: 'B-',
  AB_POSITIVE: 'AB+', AB_NEGATIVE: 'AB-', O_POSITIVE: 'O+', O_NEGATIVE: 'O-',
}
const PAGE_SIZE = 6

export function AdminPatients() {
  const [query, setQuery] = useState('')
  const [gender, setGender] = useState('All genders')
  const [bloodGroup, setBloodGroup] = useState('All blood groups')
  const [page, setPage] = useState(1)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)

  const filteredPatients = useMemo(() => demoPatients.filter((patient) => {
    const search = query.trim().toLowerCase()
    const matchesSearch = !search || patient.name.toLowerCase().includes(search) || String(patient.id).includes(search)
    const matchesGender = gender === 'All genders' || patient.gender === gender
    const matchesBlood = bloodGroup === 'All blood groups' || bloodGroupLabel[patient.bloodGroup] === bloodGroup
    return matchesSearch && matchesGender && matchesBlood
  }), [query, gender, bloodGroup])

  const pageCount = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE))
  const visiblePatients = filteredPatients.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function exportPatients() {
    const rows = [
      ['Patient ID', 'Name', 'Gender', 'Date of birth', 'Blood group'],
      ...filteredPatients.map((patient) => [patient.id, patient.name, patient.gender, patient.birthDate, bloodGroupLabel[patient.bloodGroup]]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'medicore-patients-demo.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function resetFilters() { setQuery(''); setGender('All genders'); setBloodGroup('All blood groups'); setPage(1) }

  return (
    <div className="admin-patients">
      <div className="admin-patients__intro">
        <div><h2>Patient directory</h2><p>Search and review patient demographic records.</p></div>
        <Button variant="secondary" onClick={exportPatients}><Download size={16} /> Export CSV</Button>
      </div>

      <section className="admin-patients__stats" aria-label="Patient directory summary">
        <Card className="admin-patient-stat"><span className="admin-patient-stat__icon tone-blue"><Users size={18} /></span><div><span>Total demo records</span><strong>{demoPatients.length}</strong></div></Card>
        <Card className="admin-patient-stat"><span className="admin-patient-stat__icon tone-purple"><UserRound size={18} /></span><div><span>Female patients</span><strong>{demoPatients.filter((patient) => patient.gender === 'Female').length}</strong></div></Card>
        <Card className="admin-patient-stat"><span className="admin-patient-stat__icon tone-green"><Droplets size={18} /></span><div><span>Blood groups</span><strong>{new Set(demoPatients.map((patient) => patient.bloodGroup)).size}</strong></div></Card>
      </section>

      <Card className="admin-panel admin-patients__directory">
        <div className="admin-panel__heading"><div><h3>All patients</h3><p>{filteredPatients.length} matching records in this demo dataset</p></div><Badge variant="neutral">Demo data</Badge></div>
        <div className="admin-patients__filters">
          <label className="admin-patients__search"><Search size={17} /><input aria-label="Search patients" placeholder="Search by name or patient ID" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} /></label>
          <select aria-label="Filter by gender" value={gender} onChange={(event) => { setGender(event.target.value); setPage(1) }}><option>All genders</option><option>Female</option><option>Male</option></select>
          <select aria-label="Filter by blood group" value={bloodGroup} onChange={(event) => { setBloodGroup(event.target.value); setPage(1) }}><option>All blood groups</option>{Object.values(bloodGroupLabel).map((group) => <option key={group}>{group}</option>)}</select>
          <button className="admin-patients__clear" onClick={resetFilters}><X size={14} /> Clear</button>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-patients__table">
            <thead><tr><th>Patient</th><th>Gender</th><th>Date of birth</th><th>Blood group</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {visiblePatients.map((patient) => <tr key={patient.id}>
                <td><div className="admin-person"><span className="admin-person__avatar">{patient.name.split(' ').map((part) => part[0]).join('')}</span><span><strong>{patient.name}</strong><small>PT-{patient.id}</small></span></div></td>
                <td>{patient.gender}</td>
                <td><span className="admin-patients__date"><CalendarDays size={14} />{formatDate(patient.birthDate)}</span></td>
                <td><Badge variant="neutral">{bloodGroupLabel[patient.bloodGroup]}</Badge></td>
                <td><button className="admin-patients__view" onClick={() => setSelectedPatient(patient)} aria-label={`View ${patient.name}`}><Eye size={16} /> View</button></td>
              </tr>)}
              {visiblePatients.length === 0 && <tr><td colSpan={5} className="admin-empty">No patients match your search. Try changing the filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="admin-patients__pagination"><span>Showing {filteredPatients.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filteredPatients.length)} of {filteredPatients.length}</span><div><button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} aria-label="Previous page"><ChevronLeft size={17} /></button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} aria-label="Next page"><ChevronRight size={17} /></button></div></div>
      </Card>
      <p className="admin-dashboard__disclaimer">Demo workspace · These synthetic patient records are not real patient data and are not connected to the backend.</p>

      {selectedPatient && <div className="admin-patient-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPatient(null) }}>
        <section className="admin-patient-modal" role="dialog" aria-modal="true" aria-labelledby="patient-detail-title">
          <div className="admin-patient-modal__header"><div><p>Patient record</p><h3 id="patient-detail-title">{selectedPatient.name}</h3><span>PT-{selectedPatient.id}</span></div><button onClick={() => setSelectedPatient(null)} aria-label="Close patient details"><X size={19} /></button></div>
          <div className="admin-patient-modal__details"><Detail label="Gender" value={selectedPatient.gender} /><Detail label="Date of birth" value={formatDate(selectedPatient.birthDate)} /><Detail label="Blood group" value={bloodGroupLabel[selectedPatient.bloodGroup]} /></div>
          <p className="admin-patient-modal__note">This view contains only the demographic fields available in the current patient response contract.</p>
          <div className="admin-patient-modal__footer"><Button variant="secondary" onClick={() => setSelectedPatient(null)}>Close details</Button></div>
        </section>
      </div>}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) { return <div><span>{label}</span><strong>{value}</strong></div> }
function formatDate(value: string) { return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
