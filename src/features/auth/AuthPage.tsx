import { useState, type FormEvent } from 'react'
import { Activity, ArrowRight, Eye, EyeOff, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react'
import { useAuth } from './AuthContext'
import './auth.css'

type Mode = 'login' | 'signup'
export function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      if (mode === 'login') await signIn(username.trim(), password)
      else {
        await signUp({ username: username.trim(), password, firstName: firstName.trim(), lastName: lastName.trim() })
        setMode('login'); setPassword(''); setNotice('Your patient account has been created. Sign in to continue.')
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }

  return <main className="auth-page">
    <section className="auth-brand-panel">
      <div className="auth-brand"><span className="auth-brand__mark"><HeartPulse size={24}/></span><span>CareLoop</span></div>
      <div className="auth-brand-content">
        <span className="auth-kicker"><Activity size={15}/> CONNECTED CARE, MADE CLEAR</span>
        <h1>Healthcare operations, thoughtfully connected.</h1>
        <p>A secure workspace for the people who deliver and receive care.</p>
        <div className="auth-feature"><span><ShieldCheck size={19}/></span><div><strong>Privacy-first access</strong><small>Your account and permissions are managed securely.</small></div></div>
        <div className="auth-feature"><span><Stethoscope size={19}/></span><div><strong>One connected workspace</strong><small>Patient, doctor and administration workflows.</small></div></div>
      </div>
      <p className="auth-brand-foot">CareLoop · Hospital Management Platform</p>
    </section>
    <section className="auth-form-panel">
      <div className="auth-form-wrap">
        <div className="auth-mobile-brand"><span className="auth-brand__mark"><HeartPulse size={22}/></span><strong>CareLoop</strong></div>
        <div className="auth-heading"><span className="auth-kicker">WELCOME TO CARELOOP</span><h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2><p>{mode === 'login' ? 'Enter your credentials to access your workspace.' : 'Create a patient account to get started.'}</p></div>
        {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}
        {notice && <div className="auth-alert auth-alert--success" role="status">{notice}</div>}
        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && <div className="auth-name-row"><label>First name<input autoComplete="given-name" value={firstName} onChange={e=>setFirstName(e.target.value)} required maxLength={80}/></label><label>Last name<input autoComplete="family-name" value={lastName} onChange={e=>setLastName(e.target.value)} required maxLength={80}/></label></div>}
          <label>Email or username<input type="text" autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required maxLength={160} placeholder="you@example.com"/></label>
          <label>Password<span className="auth-password"><input type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode==='login'?'Sign in':'Create patient account'}<ArrowRight size={17}/></button>
        </form>
        <p className="auth-switch">{mode==='login'?"Don't have an account?":"Already have an account?"} <button type="button" onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setNotice('')}}>{mode==='login'?'Create account':'Sign in'}</button></p>
        <p className="auth-security"><ShieldCheck size={15}/> Secure access protected by CareLoop authentication</p>
      </div>
    </section>
  </main>
}
