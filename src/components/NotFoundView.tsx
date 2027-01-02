import { Compass } from 'lucide-react'
import type { AppView } from '../types'
import { APP_ROUTES } from '../utils/routes'

interface NotFoundViewProps {
  onNavigate: (view: AppView) => void
}

export function NotFoundView({ onNavigate }: NotFoundViewProps) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-[26px] border-2 border-[#F1E4D8] bg-white px-6 py-14 text-center shadow-[0_10px_28px_-18px_rgba(30,41,59,0.24)]">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-[#FFF3E6] text-[#B45309]">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="text-xs font-bold uppercase tracking-wide text-[#B45309]">Erro 404</p>
      <h1 className="font-display text-3xl font-bold tracking-tight text-[#1E293B]">
        Página não encontrada
      </h1>
      <p className="max-w-md text-sm font-medium leading-relaxed text-[#475569]">
        O endereço que você abriu não existe no Ruta Viva. Escolha uma das rotas abaixo para
        continuar estudando.
      </p>
      <nav aria-label="Rotas disponíveis" className="mt-2 flex flex-wrap justify-center gap-2">
        {APP_ROUTES.map((route) => (
          <button
            key={route.view}
            type="button"
            onClick={() => onNavigate(route.view)}
            className="rounded-2xl border-2 border-[#F1E4D8] bg-[#FFFDF9] px-4 py-2 text-sm font-bold text-[#1E293B] transition-colors hover:bg-[#FFF3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
          >
            {route.label}
          </button>
        ))}
      </nav>
    </section>
  )
}
