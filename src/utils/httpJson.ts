export interface ParsedJsonResponse<T> {
  data: T | null
  error: string | null
}

export function statusMessagePt(status: number): string {
  if (status === 429) {
    return 'O limite de uso da IA foi atingido. Aguarde alguns minutos e tente novamente.'
  }
  if (status === 502 || status === 503 || status === 504) {
    return 'O servidor de IA demorou ou está indisponível. Tente novamente em instantes.'
  }
  if (status === 401 || status === 403) {
    return 'Não foi possível autenticar o serviço de IA agora. Tente novamente em instantes.'
  }
  return `Não foi possível gerar a resposta agora (erro ${status}). Tente novamente em instantes.`
}

export async function parseJsonResponse<T extends object>(
  response: Response,
): Promise<ParsedJsonResponse<T>> {
  let text = ''
  try {
    text = await response.text()
  } catch {
    // Corpo ilegível: cai no fallback de resposta vazia.
  }

  let data: (T & { error?: unknown }) | null = null
  if (text.trim()) {
    try {
      const parsed: unknown = JSON.parse(text)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        data = parsed as T & { error?: unknown }
      }
    } catch {
      data = null
    }
  }

  const apiError = data && typeof data.error === 'string' ? data.error.trim() : ''
  if (response.ok && data) {
    return { data, error: null }
  }
  if (response.ok) {
    return {
      data: null,
      error: 'O servidor retornou uma resposta vazia ou inválida. Tente novamente em instantes.',
    }
  }
  return { data, error: apiError || statusMessagePt(response.status) }
}

export function userFacingError(err: unknown, fallback: string): string {
  if (err instanceof TypeError) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.'
  }
  if (err instanceof Error && err.message.trim()) return err.message
  return fallback
}
