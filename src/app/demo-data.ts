export type SearchResult = { label: string; detail: string; path: string }
export const records: SearchResult[] = [
  { label: 'Ava Thompson', detail: 'Patient · MRN 20481', path: '/admin/patients' },
  { label: 'Dr. Elena Rivera', detail: 'Doctor · Cardiology', path: '/admin/doctors' },
  { label: 'Marcus Chen', detail: 'Patient · MRN 20473', path: '/reception/patients' },
]
export const initialNotifications = [
  { id: 1, title: 'New appointment request', description: 'Ava Thompson requested a cardiology consultation.', time: '8 min ago', unread: true },
  { id: 2, title: 'Record updated', description: 'A clinical note was added to Marcus Chen’s record.', time: '42 min ago', unread: true },
  { id: 3, title: 'Schedule reminder', description: 'Your next appointment begins at 10:30 AM.', time: '2 hr ago', unread: false },
]
