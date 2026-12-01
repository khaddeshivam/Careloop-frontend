import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, Mail, RefreshCw, Search, Stethoscope, Users } from 'lucide-react'
import { api } from '../../lib/api'
import './doctor-directory.css'

type Doctor = {
  id: number
  name: string
  specialization: string
  email: string
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'D'
}

export function DoctorDirectory() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [query, setQuery] = useState('')
  const [specialization, setSpecialization] = useState('All specializations')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDoctors = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.get<Doctor[]>('/admin/doctors')
      if (!Array.isArray(result)) throw new Error('The doctor directory returned an unexpected response.')
      setDoctors(result)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load the doctor directory.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadDoctors() }, [loadDoctors])

  const specializations = useMemo(
    () => [...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [doctors],
  )

  const filteredDoctors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return doctors.filter((doctor) => {
      const matchesQuery = !normalizedQuery
        || doctor.name?.toLowerCase().includes(normalizedQuery)
        || doctor.email?.toLowerCase().includes(normalizedQuery)
        || String(doctor.id).includes(normalizedQuery)
      const matchesSpecialization = specialization === 'All specializations' || doctor.specialization === specialization
      return matchesQuery && matchesSpecialization
    })
  }, [doctors, query, specialization])

  return (
    <section className="doctor-directory" aria-labelledby="doctor-directory-title">
      <div className="doctor-directory__toolbar">
        <div className="doctor-directory__heading">
          <span className="doctor-directory__heading-icon"><Stethoscope size={20}/></span>
          <div>
            <h2 id="doctor-directory-title">Care team directory</h2>
            <p>Doctor records from the hospital system.</p>
          </div>
        </div>
        <button className="doctor-directory__refresh" onClick={() => void loadDoctors()} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'is-spinning' : ''}/> Refresh
        </button>
      </div>

      <div className="doctor-directory__summary">
        <span><Users size={16}/>{loading ? 'Loading doctor records…' : `${doctors.length} doctor${doctors.length === 1 ? '' : 's'} in directory`}</span>
        <span><span className="doctor-directory__live-dot"/> Admin data</span>
      </div>

      <div className="doctor-directory__filters">
        <label className="doctor-directory__search">
          <Search size={17}/>
          <input aria-label="Search doctors" placeholder="Search name, email or doctor ID" value={query} onChange={(event) => setQuery(event.target.value)}/>
        </label>
        <select aria-label="Filter by specialization" value={specialization} onChange={(event) => setSpecialization(event.target.value)}>
          <option>All specializations</option>
          {specializations.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>

      {error && <div className="doctor-directory__error" role="alert">
        <AlertCircle size={19}/><div><strong>Could not load doctors</strong><p>{error}</p></div>
        <button onClick={() => void loadDoctors()}>Retry</button>
      </div>}

      <div className="doctor-directory__table-card">
        <div className="doctor-directory__table-scroll">
          <table className="doctor-directory__table">
            <thead><tr><th scope="col">Doctor</th><th scope="col">Doctor ID</th><th scope="col">Specialization</th><th scope="col">Email</th></tr></thead>
            <tbody>
              {loading && Array.from({ length: 5 }, (_, index) => <tr key={`loading-${index}`}>
                <td><span className="doctor-directory__skeleton doctor-directory__skeleton--name"/></td>
                <td><span className="doctor-directory__skeleton doctor-directory__skeleton--short"/></td>
                <td><span className="doctor-directory__skeleton doctor-directory__skeleton--medium"/></td>
                <td><span className="doctor-directory__skeleton doctor-directory__skeleton--email"/></td>
              </tr>)}
              {!loading && !error && filteredDoctors.map((doctor) => <tr key={doctor.id}>
                <td><div className="doctor-directory__person"><span className="doctor-directory__avatar">{initials(doctor.name)}</span><span><strong>{doctor.name || 'Unnamed doctor'}</strong><small>Care team member</small></span></div></td>
                <td><span className="doctor-directory__id">DR-{doctor.id}</span></td>
                <td>{doctor.specialization || '—'}</td>
                <td><a className="doctor-directory__email" href={`mailto:${doctor.email}`}><Mail size={14}/>{doctor.email || '—'}</a></td>
              </tr>)}
              {!loading && !error && filteredDoctors.length === 0 && <tr><td colSpan={4} className="doctor-directory__empty"><Stethoscope size={24}/><strong>{doctors.length ? 'No doctors match these filters' : 'No doctor records yet'}</strong><span>{doctors.length ? 'Try another search or specialization.' : 'The hospital API returned an empty directory.'}</span></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="doctor-directory__footer">{loading ? 'Loading records…' : `Showing ${filteredDoctors.length} of ${doctors.length} doctor records`}</div>
      </div>
      <p className="doctor-directory__privacy">Email addresses are displayed only in the administrator workspace. Access is enforced by the backend.</p>
    </section>
  )
}
