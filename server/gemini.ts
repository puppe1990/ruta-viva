import { GoogleGenAI } from '@google/genai'

// gemini-helium tem teto de 20 requisições/dia no Free Tier e derruba a IA em produção.
export const DEFAULT_GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-3.1-flash-lite']
export const GEMINI_REQUEST_TIMEOUT_MS = 12_000

export function resolveGeminiModels(raw: string | undefined = process.env.GEMINI_MODEL): string[] {
  const configured = (raw ?? '')
    .split(',')
    .map((model) => model.trim())
    .filter(Boolean)
  return configured.length > 0 ? configured : [...DEFAULT_GEMINI_MODELS]
}

export function geminiStatus(err: unknown): number {
  if (!err || typeof err !== 'object') return 0
  const record = err as { statusCode?: unknown; status?: unknown; code?: unknown }
  if (typeof record.statusCode === 'number') return record.statusCode
  if (typeof record.status === 'number') return record.status
  if (typeof record.code === 'number') return record.code
  const message = err instanceof Error ? err.message : String(err)
  const match = message.match(/\b(?:http\s*)?([45]\d\d)\b/i)
  return match ? Number(match[1]) : 0
}

function isTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const name = 'name' in err && typeof err.name === 'string' ? err.name : ''
  if (name === 'TimeoutError' || name === 'AbortError') return true
  const message = err instanceof Error ? err.message : String(err)
  return /timed?\s*out|timeout|aborted due to timeout/i.test(message)
}

function isFallbackStatus(status: number): boolean {
  return status === 404 || status === 429 || status === 500 || status === 503
}

export function isModelFallbackError(err: unknown): boolean {
  return isFallbackStatus(geminiStatus(err))
}

export function getGeminiErrorInfo(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err)
  const lower = raw.toLowerCase()
  const status = geminiStatus(err)

  if (isTimeoutError(err)) {
    return {
      status: 504,
      message: 'A IA demorou demais para responder. Tente novamente em instantes.',
    }
  }
  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      message: 'O limite de uso da IA foi atingido. Aguarde alguns minutos e tente novamente.',
    }
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid')
  ) {
    return {
      status: 403,
      message:
        'Não foi possível validar a chave de API. Confira a configuração em Settings > Secrets.',
    }
  }
  if (status === 404) {
    return {
      status: 503,
      message:
        'O modelo de IA configurado não está disponível agora. Tente novamente em instantes.',
    }
  }
  return {
    status: 500,
    message: 'Não foi possível obter uma resposta do serviço agora. Tente novamente em instantes.',
  }
}

export async function createInteractionWithFallback<T>(
  create: (model: string) => Promise<T>,
  models: string[] = resolveGeminiModels(),
): Promise<T> {
  let lastError: unknown
  for (const [index, model] of models.entries()) {
    try {
      return await create(model)
    } catch (err) {
      lastError = err
      const nextModel = models[index + 1]
      if (!nextModel || !isModelFallbackError(err)) throw err
      const status = geminiStatus(err)
      console.warn(`[gemini] ${model} falhou (${status || 'sem status'}); tentando ${nextModel}`)
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Nenhum modelo Gemini configurado')
}

export function createGeminiClient(apiKey: string | undefined): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  })
}
