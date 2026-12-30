export const DEFAULT_NIM_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b'
export const NIM_REQUEST_TIMEOUT_MS = 12_000

const DEFAULT_NIM_BASE_URL = 'https://integrate.api.nvidia.com/v1'

export interface NimTurn {
  role: 'user' | 'assistant'
  text: string
}

export interface NimStructuredRequest {
  model: string
  system: string
  turns: NimTurn[]
  schemaName: string
  schema: Record<string, unknown>
  maxTokens?: number
}

export interface NimStreamRequest {
  model: string
  system: string
  turns: NimTurn[]
  maxTokens?: number
}

export class NimError extends Error {
  readonly statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.name = 'NimError'
    this.statusCode = statusCode
  }
}

export function hasNimKey(): boolean {
  return Boolean(process.env.NVIDIA_API_KEY || process.env.NVIDIA_NIM_API_KEY)
}

function getNimApiKey(): string {
  return process.env.NVIDIA_API_KEY || process.env.NVIDIA_NIM_API_KEY || ''
}

export function resolveNimModel(raw: string | undefined = process.env.NVIDIA_NIM_MODEL): string {
  return (raw ?? '').trim() || DEFAULT_NIM_MODEL
}

function nimBaseUrl(): string {
  return (process.env.NVIDIA_NIM_BASE_URL || DEFAULT_NIM_BASE_URL).replace(/\/+$/, '')
}

export function buildNimMessages(system: string, turns: NimTurn[]) {
  return [
    { role: 'system', content: system },
    ...turns.map((turn) => ({ role: turn.role, content: turn.text })),
  ]
}

export function buildNimStructuredBody(request: NimStructuredRequest) {
  return {
    model: request.model,
    messages: buildNimMessages(request.system, request.turns),
    max_tokens: request.maxTokens ?? 1500,
    temperature: 0.7,
    stream: false,
    // Sem isso, os modelos reasoning gastam o teto de tokens pensando e devolvem content vazio.
    chat_template_kwargs: { enable_thinking: false },
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: request.schemaName,
        strict: true,
        schema: request.schema,
      },
    },
  }
}

export function buildNimStreamBody(request: NimStreamRequest) {
  return {
    model: request.model,
    messages: buildNimMessages(request.system, request.turns),
    max_tokens: request.maxTokens ?? 900,
    temperature: 0.7,
    stream: true,
    chat_template_kwargs: { enable_thinking: false },
  }
}

async function nimHttpError(response: Response): Promise<NimError> {
  let detail = ''
  try {
    const text = await response.text()
    try {
      const parsed = JSON.parse(text) as {
        error?: { message?: string } | string
        detail?: string
        message?: string
      }
      if (typeof parsed.error === 'string') detail = parsed.error
      else if (parsed.error?.message) detail = parsed.error.message
      else if (typeof parsed.detail === 'string') detail = parsed.detail
      else if (typeof parsed.message === 'string') detail = parsed.message
    } catch {
      detail = text.slice(0, 300)
    }
  } catch {
    detail = ''
  }
  return new NimError(response.status, detail || `NIM respondeu HTTP ${response.status}`)
}

function nimHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${getNimApiKey()}`,
    'Content-Type': 'application/json',
  }
}

export async function requestNimStructured(request: NimStructuredRequest): Promise<string> {
  const response = await fetch(`${nimBaseUrl()}/chat/completions`, {
    method: 'POST',
    headers: nimHeaders(),
    body: JSON.stringify(buildNimStructuredBody(request)),
    signal: AbortSignal.timeout(NIM_REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) throw await nimHttpError(response)

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: unknown } }>
  }
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) {
    throw new NimError(502, 'NIM retornou resposta vazia')
  }
  return content
}

export function extractNimSseDelta(line: string): string | null {
  const trimmed = line.trim()
  if (!trimmed.startsWith('data:')) return null
  const payload = trimmed.slice(5).trim()
  if (!payload || payload === '[DONE]') return null

  let parsed: unknown
  try {
    parsed = JSON.parse(payload)
  } catch {
    return null
  }
  const data = parsed as {
    choices?: Array<{ delta?: { content?: unknown } }>
    error?: { message?: string }
  }
  if (data.error?.message) throw new NimError(502, data.error.message)
  const content = data.choices?.[0]?.delta?.content
  return typeof content === 'string' && content ? content : null
}

export async function* parseNimSseStream(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const delta = extractNimSseDelta(line)
        if (delta) yield delta
      }
    }
    buffer += decoder.decode()
    if (buffer) {
      const delta = extractNimSseDelta(buffer)
      if (delta) yield delta
    }
  } finally {
    reader.releaseLock()
  }
}

export async function openNimTextStream(request: NimStreamRequest): Promise<AsyncIterable<string>> {
  const controller = new AbortController()
  const headerTimer = setTimeout(() => controller.abort(), NIM_REQUEST_TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(`${nimBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers: nimHeaders(),
      body: JSON.stringify(buildNimStreamBody(request)),
      signal: controller.signal,
    })
  } finally {
    clearTimeout(headerTimer)
  }
  if (!response.ok) throw await nimHttpError(response)
  if (!response.body) throw new NimError(502, 'NIM não retornou corpo em streaming')
  return parseNimSseStream(response.body)
}
