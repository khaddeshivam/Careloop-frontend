import { useCallback, useEffect, useState } from 'react'
import { UserRound } from 'lucide-react'
import { defaultPath, navigation, type NavItem, type Role } from './config'

export type Route = { role: Role; item: NavItem }

export function resolveRoute(pathname: string): Route | undefined {
  for (const role of Object.keys(navigation) as Role[]) {
    const item = navigation[role].find((candidate) => candidate.path === pathname)
    if (item) return { role, item }
  }
  const profile = pathname.match(/^\/(admin|reception|doctor|patient)\/profile$/)
  if (profile) {
    const role = profile[1] as Role
    return { role, item: { label: 'My Profile', path: pathname, icon: UserRound, description: 'Your CareLoop profile and preferences' } }
  }
}

export function navigate(path: string) { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')) }

export function useRoute(initialRole: Role) {
  const [pathname, setPathname] = useState(() => resolveRoute(window.location.pathname)?.item.path ?? defaultPath(initialRole))
  useEffect(() => {
    if (!resolveRoute(window.location.pathname)) navigate(defaultPath(initialRole))
    const update = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', update)
    return () => window.removeEventListener('popstate', update)
  }, [initialRole])
  return { pathname, route: resolveRoute(pathname), go: useCallback((path: string) => navigate(path), []) }
}
