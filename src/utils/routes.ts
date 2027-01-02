import type { AppView } from '../types'

export interface AppRoute {
  view: AppView
  path: string
  label: string
}

export const APP_ROUTES: readonly AppRoute[] = [
  { view: 'paises', path: '/paises', label: 'Países' },
  { view: 'exercicios', path: '/exercicios', label: 'Exercícios' },
  { view: 'conversacao', path: '/conversacao', label: 'Conversação' },
  { view: 'flerte', path: '/flerte', label: 'Flerte' },
  { view: 'tutor', path: '/tutor', label: 'Tutor IA' },
  { view: 'caderno', path: '/caderno', label: 'Caderno' },
]

export const HOME_PATH = '/paises'

export interface ResolvedRoute {
  view: AppView | null
  redirectTo: string | null
}

export function normalizePathname(pathname: string): string {
  const pathOnly = pathname.split(/[?#]/)[0]?.trim() ?? ''
  if (!pathOnly || pathOnly === '/') return '/'
  const withoutEdgeSlashes = pathOnly.replace(/^\/+/, '').replace(/\/+$/, '')
  return `/${withoutEdgeSlashes}`.toLowerCase()
}

export function viewToPath(view: AppView): string {
  const route = APP_ROUTES.find((candidate) => candidate.view === view)
  if (!route) {
    throw new Error(`View sem rota definida: ${String(view)}`)
  }
  return route.path
}

export function resolveRoute(pathname: string): ResolvedRoute {
  const normalized = normalizePathname(pathname)
  if (normalized === '/' || normalized === '/index.html') {
    return { view: 'paises', redirectTo: HOME_PATH }
  }
  const route = APP_ROUTES.find((candidate) => candidate.path === normalized)
  return route ? { view: route.view, redirectTo: null } : { view: null, redirectTo: null }
}

export function routeLabel(view: AppView | null): string {
  return APP_ROUTES.find((route) => route.view === view)?.label ?? 'Página não encontrada'
}

export function routeDocumentTitle(view: AppView | null): string {
  return view ? `${routeLabel(view)} · Ruta Viva` : 'Página não encontrada · Ruta Viva'
}
