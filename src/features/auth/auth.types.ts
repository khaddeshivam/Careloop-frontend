export type BackendRole = 'ADMIN' | 'DOCTOR' | 'PATIENT'
export type AuthUser = { id: number; username: string; roles: BackendRole[] }
export type LoginResponse = { jwt: string; refreshToken: string; userId: number }
export type SignupRequest = { username: string; password: string; firstName: string; lastName: string }
