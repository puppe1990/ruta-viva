import { useState } from 'react'
import { Menu, MessageSquareText, UserRound, X } from 'lucide-react'
import type { AppView, CountryId } from '../types'
import { getCountryTheme } from '../utils/themes'

interface TopBarProps {
  activeView: AppView
  selectedCountryId: CountryId
  isSignedIn: boolean
  onSelectView: (view: AppView) => void
  onOpenTutorDrawer: () => void
  onOpenAccount: () => void
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'paises', label: 'Países' },
  { id: 'exercicios', label: 'Exercícios' },
  { id: 'conversacao', label: 'Conversação' },
  { id: 'flerte', label: 'Flerte' },
  { id: 'tutor', label: 'Tutor IA' },
  { id: 'caderno', label: 'Caderno' },
]

export function TopBar({
  activeView,
  selectedCountryId,
  isSignedIn,
  onSelectView,
  onOpenTutorDrawer,
  onOpenAccount,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const theme = getCountryTheme(selectedCountryId)

  const handleNav = (view: AppView) => {
    onSelectView(view)
    setMobileOpen(false)
  }

  const handleOpenAccount = () => {
    setMobileOpen(false)
    onOpenAccount()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#F3E8DD] bg-[#FFFDF9]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('paises')}
          className="font-display text-2xl font-bold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0 transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded-lg"
        >
          Ruta <span className={theme.textAccent}>Viva</span>
        </button>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-2 text-sm font-bold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-xl px-3.5 py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                  isActive
                    ? `${theme.softBg} ${theme.textAccent}`
                    : 'text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenAccount}
            aria-label="Abrir conta e sincronização"
            title={isSignedIn ? 'Conta conectada' : 'Entrar e sincronizar'}
            className="relative hidden md:inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F1E4D8] bg-white text-[#1E293B] hover:bg-[#FFF3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <UserRound className="h-5 w-5" aria-hidden="true" />
            {isSignedIn && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#0F766E] ring-2 ring-white"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenTutorDrawer}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-white whitespace-nowrap shrink-0 transition-all hover:brightness-105 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.buttonBg} ${theme.buttonShadow}`}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>Tirar dúvida</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F1E4D8] bg-white text-[#1E293B] hover:bg-[#FFF3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navegação móvel"
          className="md:hidden border-t border-[#F3E8DD] bg-[#FFFDF9] px-4 py-3"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 text-left text-sm font-bold transition-colors ${
                    isActive
                      ? `${theme.softBg} ${theme.textAccent}`
                      : 'text-[#334155] hover:bg-[#FFF3E6]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <div className="mt-1 border-t border-[#F3E8DD] pt-1">
              <button
                type="button"
                onClick={handleOpenAccount}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-4 text-left text-sm font-bold text-[#334155] transition-colors hover:bg-[#FFF3E6]"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                {isSignedIn ? 'Conta conectada' : 'Entrar e sincronizar'}
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
