import { useCallback, useEffect, useState } from 'react'
import type { AppView } from '../types'
import { resolveRoute, routeDocumentTitle, viewToPath } from '../utils/routes'

function readViewFromLocation(): AppView | null {
  const resolved = resolveRoute(window.location.pathname)
  if (resolved.redirectTo) {
    window.history.replaceState(null, '', resolved.redirectTo)
  }
  return resolved.view
}

export function useAppRoute() {
  const [view, setView] = useState<AppView | null>(readViewFromLocation)

  useEffect(() => {
    const handlePopState = () => setView(readViewFromLocation())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    document.title = routeDocumentTitle(view)
  }, [view])

  const navigate = useCallback((next: AppView) => {
    const path = viewToPath(next)
    if (window.location.pathname !== path) {
      window.history.pushState({ view: next }, '', path)
    }
    setView(next)
    window.scrollTo({ top: 0 })
  }, [])

  return { view, navigate }
}
