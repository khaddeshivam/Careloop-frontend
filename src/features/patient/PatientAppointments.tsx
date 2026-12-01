import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, RefreshCw } from 'lucide-react'
import { api } from '../../lib/api'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import './patient-workspace.css'
type Status = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
type Appointment = { id: number; appointmentTime: string; reason: string | null; status: Status; doctor?: { id: number; name: string; specialization: string; email?: string } }
const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
export function PatientAppointments() {
 const [items,setItems]=useState<Appointment[]>([]); const [loading,setLoading]=useState(true); const [refreshing,setRefreshing]=useState(false); const [error,setError]=useState(''); const [filter,setFilter]=useState('ALL'); const [busyId,setBusyId]=useState<number|null>(null)
 async function load(quiet=false){quiet?setRefreshing(true):setLoading(true);setError('');try{const data=await api.get<Appointment[]>('/patients/appointments');setItems(Array.isArray(data)?data:[])}catch(e){setError(e instanceof Error?e.message:'Unable to load appointments.')}finally{setLoading(false);setRefreshing(false)}}
 useEffect(()=>{void load()},[])
 async function cancel(item:Appointment){if(!window.confirm(`Cancel appointment #${item.id}?`))return;setBusyId(item.id);setError('');try{await api.delete<void>(`/patients/appointments/${item.id}`);await load(true)}catch(e){setError(e instanceof Error?e.message:'Unable to cancel appointment.')}finally{setBusyId(null)}}
 const filtered=useMemo(()=>items.filter(a=>filter==='ALL'||a.status===filter).sort((a,b)=>new Date(b.appointmentTime).getTime()-new Date(a.appointmentTime).getTime()),[items,filter])
 const counts={ALL:items.length,SCHEDULED:items.filter(a=>a.status==='SCHEDULED').length,COMPLETED:items.filter(a=>a.status==='COMPLETED').length,CANCELLED:items.filter(a=>a.status==='CANCELLED').length}
 return <section className="patient-workspace"><div className="patient-workspace__intro"><div><span className="care-eyebrow">YOUR CARE HISTORY</span><h2>My appointments</h2><p>Review upcoming visits and your previous appointment records.</p></div><Button variant="secondary" onClick={()=>void load(true)} loading={refreshing}><RefreshCw size={15}/> Refresh</Button></div>
 {error&&<div className="patient-alert patient-alert--error" role="alert">{error}</div>}<div className="patient-counts">{(['ALL','SCHEDULED','COMPLETED','CANCELLED'] as const).map(s=><button key={s} className={filter===s?'is-active':''} onClick={()=>setFilter(s)}><strong>{counts[s]}</strong><span>{s==='ALL'?'Total':s.charAt(0)+s.slice(1).toLowerCase()}</span></button>)}</div>
 {loading?<div className="patient-state">Loading your appointments…</div>:filtered.length===0?<div className="patient-state"><CalendarDays size={26}/><strong>{items.length?'No appointments in this filter':'No appointments yet'}</strong><p>{items.length?'Choose another status to view your records.':'Find a doctor to request your first appointment.'}</p></div>:<div className="patient-appointment-list">{filtered.map(a=><article key={a.id} className="patient-appointment"><span className="patient-appointment__icon"><CalendarDays size={19}/></span><div className="patient-appointment__body"><div className="patient-appointment__top"><strong>{a.doctor?.name||'Doctor details unavailable'}</strong><Badge variant={a.status==='COMPLETED'?'success':a.status==='CANCELLED'?'danger':'warning'}>{a.status}</Badge></div><span>{a.doctor?.specialization||'Specialization not listed'}</span><p>{dateTime(a.appointmentTime)} · Appointment #{a.id}</p>{a.reason&&<small>Reason: {a.reason}</small>}</div>{a.status==='SCHEDULED'&&<Button variant="danger" size="sm" loading={busyId===a.id} onClick={()=>void cancel(a)}>Cancel</Button>}</article>)}</div>}
 <p className="patient-form-note">Only appointments belonging to your authenticated patient account are returned by the backend. Cancellation is available only while an appointment is scheduled.</p></section>
}
