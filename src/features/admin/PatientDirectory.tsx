import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, ChevronLeft, ChevronRight, Droplets, RefreshCw, Users } from 'lucide-react'
import { api } from '../../lib/api'
import './patient-directory.css'

type BloodGroup =
  | 'A_POSITIVE' | 'A_NEGATIVE'
  | 'B_POSITIVE' | 'B_NEGATIVE'
  | 'AB_POSITIVE' | 'AB_NEGATIVE'
  | 'O_POSITIVE' | 'O_NEGATIVE'

type Patient = {
  id: number
  name: string
  gender: string
  birthDate: string
  bloodGroup: BloodGroup
}

const PAGE_SIZE = 10
type PatientPage = { content: Patient[]; page: number; size: number; totalElements: number; totalPages: number }
const bloodGroupLabels: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+', A_NEGATIVE: 'A−',
  B_POSITIVE: 'B+', B_NEGATIVE: 'B−',
  AB_POSITIVE: 'AB+', AB_NEGATIVE: 'AB−',
  O_POSITIVE: 'O+', O_NEGATIVE: 'O−',
}

function formatDate(value: string) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'P'
}

export function PatientDirectory() {
  const [page, setPage] = useState(0)
  const [patients, setPatients] = useState<Patient[]>([])
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPatients = useCallback(async (pageToLoad: number) => {
    setLoading(true)
    setError('')
    try {
      const result = await api.get<PatientPage>(`/admin/patients?page=${pageToLoad}&size=${PAGE_SIZE}`)
      if (!result || !Array.isArray(result.content)) throw new Error('The patient directory returned an unexpected response.')
      setPatients(result.content)
      setTotalElements(result.totalElements)
      setTotalPages(result.totalPages)
      setPage(result.page)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load the patient directory.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPatients(0)
  }, [loadPatients])

  const canGoNext = page + 1 < totalPages

  return (
    <section className="patient-directory" aria-labelledby="patient-directory-title">
      <div className="patient-directory__toolbar">
        <div className="patient-directory__summary">
          <span className="patient-directory__summary-icon"><Users size={19}/></span>
          <div>
            <h2 id="patient-directory-title">Patient directory</h2>
            <p>Patient demographic records provided by the hospital system.</p>
          </div>
        </div>
        <button className="patient-directory__refresh" onClick={() => void loadPatients(page)} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'is-spinning' : ''}/> Refresh
        </button>
      </div>

      <div className="patient-directory__meta">
        <span><span className="patient-directory__live-dot"/> Connected to hospital records</span>
        <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
      </div>

      {error && (
        <div className="patient-directory__error" role="alert">
          <AlertCircle size={19}/>
          <div><strong>Could not load patients</strong><p>{error}</p></div>
          <button onClick={() => void loadPatients(page)}>Retry</button>
        </div>
      )}

      <div className="patient-directory__table-card">
        <div className="patient-directory__table-scroll">
          <table className="patient-directory__table">
            <thead>
              <tr>
                <th scope="col">Patient</th>
                <th scope="col">Patient ID</th>
                <th scope="col">Gender</th>
                <th scope="col">Date of birth</th>
                <th scope="col">Blood group</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 5 }, (_, index) => (
                <tr key={`loading-${index}`} className="patient-directory__loading-row">
                  <td><span className="patient-directory__skeleton patient-directory__skeleton--name"/></td>
                  <td><span className="patient-directory__skeleton patient-directory__skeleton--short"/></td>
                  <td><span className="patient-directory__skeleton patient-directory__skeleton--short"/></td>
                  <td><span className="patient-directory__skeleton patient-directory__skeleton--medium"/></td>
                  <td><span className="patient-directory__skeleton patient-directory__skeleton--short"/></td>
                </tr>
              ))}
              {!loading && !error && patients.map((patient) => (
                <tr key={patient.id}>
                  <td>
                    <div className="patient-directory__person">
                      <span className="patient-directory__avatar">{initials(patient.name)}</span>
                      <span><strong>{patient.name || 'Unnamed patient'}</strong><small>Patient record</small></span>
                    </div>
                  </td>
                  <td><span className="patient-directory__id">PT-{patient.id}</span></td>
                  <td>{patient.gender || '—'}</td>
                  <td>{formatDate(patient.birthDate)}</td>
                  <td>
                    <span className="patient-directory__blood"><Droplets size={14}/>{bloodGroupLabels[patient.bloodGroup] ?? patient.bloodGroup ?? '—'}</span>
                  </td>
                </tr>
              ))}
              {!loading && !error && patients.length === 0 && (
                <tr><td colSpan={5} className="patient-directory__empty"><Users size={24}/><strong>No patient records on this page</strong><span>There are no records to display here.</span></td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="patient-directory__pagination">
          <span>{loading ? 'Loading records…' : `Showing ${patients.length} of ${totalElements} patient records`}</span>
          <div>
            <button onClick={() => void loadPatients(page - 1)} disabled={loading || page === 0} aria-label="Previous page"><ChevronLeft size={17}/> Previous</button>
            <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
            <button onClick={() => void loadPatients(page + 1)} disabled={loading || !canGoNext} aria-label="Next page">Next <ChevronRight size={17}/></button>
          </div>
        </div>
      </div>
      <p className="patient-directory__privacy">Patient information is visible here because your authenticated account has the administrator role.</p>
    </section>
  )
}
