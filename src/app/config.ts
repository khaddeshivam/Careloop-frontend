import type { LucideIcon } from 'lucide-react'
import { Activity, CalendarCheck, CalendarDays, ClipboardList, FileText, HeartPulse, LayoutDashboard, Settings, ShieldCheck, Stethoscope, UserCheck, UserCog, Users } from 'lucide-react'

export type Role = 'admin' | 'reception' | 'doctor' | 'patient'
export type NavItem = { label: string; path: string; icon: LucideIcon; description: string }
const nav = (role: Role, label: string, segment: string, icon: LucideIcon, description: string): NavItem => ({ label, path: `/${role}/${segment}`, icon, description })

export const roles: Record<Role, { label: string; name: string; initials: string; overview: string }> = {
  admin: { label: 'Administrator', name: 'Dr. Maya Reynolds', initials: 'MR', overview: 'Clinic operations at a glance' },
  reception: { label: 'Receptionist', name: 'Jordan Lee', initials: 'JL', overview: 'Front desk workspace' },
  doctor: { label: 'Doctor', name: 'Dr. Arjun Mehta', initials: 'AM', overview: 'Your clinical workspace' },
  patient: { label: 'Patient', name: 'Olivia Carter', initials: 'OC', overview: 'Your care, organized' },
}

export const navigation: Record<Role, NavItem[]> = {
  admin: [
    nav('admin', 'Overview', 'dashboard', LayoutDashboard, 'Clinic overview'), nav('admin', 'Patients', 'patients', Users, 'Patient directory'), nav('admin', 'Doctors', 'doctors', Stethoscope, 'Care team directory'), nav('admin', 'Appointments', 'appointments', CalendarDays, 'Appointment management'), nav('admin', 'Staff Management', 'staff', UserCog, 'Staff workspace'), nav('admin', 'Reports', 'reports', FileText, 'Clinic reports'), nav('admin', 'Activity History', 'activity', Activity, 'Recent activity'), nav('admin', 'Settings', 'settings', Settings, 'Workspace settings'),
  ],
  reception: [
    nav('reception', 'Overview', 'dashboard', LayoutDashboard, 'Front desk overview'), nav('reception', 'Patients', 'patients', Users, 'Patient directory'), nav('reception', 'Appointments', 'appointments', CalendarDays, 'Appointment calendar'), nav('reception', 'Doctor Availability', 'availability', UserCheck, 'Provider availability'), nav('reception', 'Check-in Queue', 'check-in', ClipboardList, 'Today’s arrivals'), nav('reception', 'Settings', 'settings', Settings, 'Workspace settings'),
  ],
  doctor: [
    nav('doctor', 'Overview', 'dashboard', LayoutDashboard, 'Clinical overview'), nav('doctor', 'My Schedule', 'schedule', CalendarCheck, 'Your upcoming schedule'), nav('doctor', 'Patients', 'patients', Users, 'Your patients'), nav('doctor', 'Consultations', 'consultations', Stethoscope, 'Consultation workspace'), nav('doctor', 'Prescriptions', 'prescriptions', FileText, 'Prescription management'), nav('doctor', 'Medical Records', 'records', HeartPulse, 'Clinical records'), nav('doctor', 'Settings', 'settings', Settings, 'Account settings'),
  ],
  patient: [
    nav('patient', 'Overview', 'dashboard', LayoutDashboard, 'Care overview'), nav('patient', 'Find Doctors', 'doctors', Stethoscope, 'Browse providers'), nav('patient', 'Book Appointment', 'book-appointment', CalendarCheck, 'Schedule care'), nav('patient', 'My Appointments', 'appointments', CalendarDays, 'Your appointments'), nav('patient', 'Medical Records', 'records', HeartPulse, 'Your records'), nav('patient', 'Prescriptions', 'prescriptions', FileText, 'Your prescriptions'), nav('patient', 'My Profile', 'profile', ShieldCheck, 'Your profile'),
  ],
}

export const roleOrder: Role[] = ['admin', 'reception', 'doctor', 'patient']
export const defaultPath = (role: Role) => `/${role}/dashboard`
