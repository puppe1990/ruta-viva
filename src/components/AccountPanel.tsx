import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Loader2,
  LogIn,
  LogOut,
  UserRound,
  X,
} from 'lucide-react'
import type { CloudSession, SyncStatus } from '../types'
import { cloudApi, CloudApiError } from '../utils/cloudApi'

interface AccountPanelProps {
  session: CloudSession | null
  syncStatus: SyncStatus
  onAuthenticated: (session: CloudSession) => void
  onLogout: () => void
  onClose: () => void
}

type AuthMode = 'login' | 'register'

const INPUT_CLASS =
  'w-full rounded-2xl border-2 border-[#F1E4D8] bg-[#FFFDF9] px-4 py-3 text-sm font-semibold text-[#1E293B] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:bg-white'

const SYNC_LABELS: Record<SyncStatus, string> = {
  idle: 'Sincronização pronta.',
  saving: 'Sincronizando seu progresso…',
  saved: 'Tudo sincronizado neste espaço.',
  error: 'Não foi possível sincronizar agora. Seu progresso segue salvo neste navegador.',
}

export function AccountPanel({
  session,
  syncStatus,
  onAuthenticated,
  onLogout,
  onClose,
}: AccountPanelProps) {
  const [mode, setMode] = useState<AuthMode>('login')
  const [tenantSlug, setTenantSlug] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const switchMode = (next: AuthMode) => {
    setMode(next)
    setError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const nextSession =
        mode === 'login'
          ? await cloudApi.login({ tenantSlug, email, password })
          : await cloudApi.signUp({
              tenantSlug,
              tenantName: tenantSlug,
              email,
              password,
              displayName,
            })
      setPassword('')
      onAuthenticated(nextSession)
    } catch (err) {
      setError(
        err instanceof CloudApiError
          ? err.message
          : 'Não foi possível conectar agora. Tente novamente em instantes.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Conta e sincronização"
    >
      <button
        type="button"
        aria-label="Fechar conta"
        onClick={onClose}
        className="fixed inset-0 bg-[#1E293B]/35 backdrop-blur-[2px]"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[#F1E4D8] bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-[#F3E8DD] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
              <Cloud className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#1E293B]">
                Conta e sincronização
              </h2>
              <p className="text-xs font-bold text-[#64748B]">
                Seu progresso no espaço do seu grupo ou escola
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de conta"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#F1E4D8] text-[#475569] hover:bg-[#FFF3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {session ? (
            <div className="space-y-4">
              <section className="rounded-3xl border-2 border-[#CCFBF1] bg-[#F0FDFA] p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E] font-display text-xl font-bold text-white">
                    {session.user.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-bold text-[#1E293B]">
                      {session.user.displayName}
                    </p>
                    <p className="truncate text-xs font-semibold text-[#475569]">
                      {session.user.email}
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl bg-white/80 px-3 py-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                    Espaço
                  </p>
                  <p className="font-display text-sm font-bold text-[#1E293B]">
                    {session.tenant.name}
                  </p>
                  {session.tenant.name !== session.tenant.slug && (
                    <p className="font-mono text-xs text-[#64748B]">{session.tenant.slug}</p>
                  )}
                </div>
              </section>

              <div
                className={`flex items-start gap-2 rounded-2xl border-2 px-3 py-3 text-xs font-bold ${
                  syncStatus === 'error'
                    ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
                    : 'border-[#F3E8DD] bg-[#FFFDF9] text-[#475569]'
                }`}
                role="status"
              >
                {syncStatus === 'saving' ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : syncStatus === 'saved' ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                    aria-hidden="true"
                  />
                ) : syncStatus === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Cloud className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{SYNC_LABELS[syncStatus]}</span>
              </div>

              <p className="text-xs font-semibold leading-relaxed text-[#64748B]">
                Exercícios, passaporte, gírias salvas, conversas e mensagens do tutor ficam
                guardados no SQLite deste espaço. Quem entra com este e-mail e senha no mesmo espaço
                recupera o progresso em outro navegador.
              </p>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#FECDD3] bg-white px-4 py-3 text-sm font-bold text-[#BE123C] transition-colors hover:bg-[#FFF1F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair desta conta
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#FFF3E6] p-1">
                {(['login', 'register'] as AuthMode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => switchMode(item)}
                    aria-pressed={mode === item}
                    className={`rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                      mode === item
                        ? 'bg-white text-[#0F766E] shadow-sm'
                        : 'text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    {item === 'login' ? 'Entrar' : 'Criar conta'}
                  </button>
                ))}
              </div>

              <p className="text-xs font-semibold leading-relaxed text-[#64748B]">
                {mode === 'login'
                  ? 'Entre com o espaço, e-mail e senha para puxar seu progresso salvo no servidor.'
                  : 'Escolha um espaço (ex.: o nome da sua escola ou grupo). Quem usar o mesmo espaço fica no mesmo espaço, mas cada conta tem o próprio progresso.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#334155]">Espaço</span>
                  <input
                    className={INPUT_CLASS}
                    value={tenantSlug}
                    onChange={(event) => setTenantSlug(event.target.value)}
                    placeholder="escola-solar"
                    autoComplete="organization"
                    required
                    minLength={2}
                    maxLength={40}
                    pattern="[a-zA-Z0-9][a-zA-Z0-9\-]{1,39}"
                    title="Use 2 a 40 letras, números ou hífen (sem espaços)."
                  />
                  <span className="mt-1 block text-[11px] font-semibold text-[#94A3B8]">
                    Identificador do grupo: letras minúsculas, números ou hífen.
                  </span>
                </label>

                {mode === 'register' && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold text-[#334155]">Seu nome</span>
                    <input
                      className={INPUT_CLASS}
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="Como quer ser chamado"
                      autoComplete="name"
                      maxLength={80}
                    />
                  </label>
                )}

                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#334155]">E-mail</span>
                  <input
                    className={INPUT_CLASS}
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="voce@exemplo.com"
                    autoComplete="email"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#334155]">Senha</span>
                  <input
                    className={INPUT_CLASS}
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={mode === 'register' ? 'Pelo menos 8 caracteres' : 'Sua senha'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    required
                    minLength={mode === 'register' ? 8 : undefined}
                    maxLength={200}
                  />
                </label>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border-2 border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-bold text-[#BE123C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F766E] px-4 py-3 text-sm font-bold text-white shadow-[0_3px_0_0_#134E4A] transition-all hover:bg-[#115E59] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : mode === 'login' ? (
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <UserRound className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy
                    ? 'Conectando…'
                    : mode === 'login'
                      ? 'Entrar e sincronizar'
                      : 'Criar conta e sincronizar'}
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
