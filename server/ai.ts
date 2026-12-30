import type { GoogleGenAI } from '@google/genai'
import {
  createGeminiClient,
  createInteractionWithFallback,
  GEMINI_REQUEST_TIMEOUT_MS,
  geminiStatus,
  getGeminiErrorInfo,
} from './gemini.ts'
import { hasNimKey, openNimTextStream, requestNimStructured, resolveNimModel } from './nim.ts'

export interface AiTurn {
  role: 'user' | 'assistant'
  text: string
}

export interface StructuredAiRequest {
  system: string
  turns: AiTurn[]
  schemaName: string
  schema: Record<string, unknown>
  maxTokens?: number
}

export interface TextAiRequest {
  system: string
  turns: AiTurn[]
  maxTokens?: number
}

let geminiClient: GoogleGenAI | null = null

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) geminiClient = createGeminiClient(process.env.GEMINI_API_KEY)
  return geminiClient
}

export function hasAiProvider(): boolean {
  return hasNimKey() || Boolean(process.env.GEMINI_API_KEY)
}

export function missingAiKeyMessage(): string {
  return 'Nenhuma chave de IA está configurada no ambiente (NVIDIA_API_KEY ou GEMINI_API_KEY). Verifique o painel Settings > Secrets.'
}

export function getAiErrorInfo(err: unknown): { status: number; message: string } {
  if (!hasAiProvider()) {
    return { status: 503, message: missingAiKeyMessage() }
  }
  return getGeminiErrorInfo(err)
}

function isProviderFallbackError(err: unknown): boolean {
  const status = geminiStatus(err)
  if (status === 0) return true
  return (
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 408 ||
    status === 429 ||
    status >= 500
  )
}

export function extractFirstJsonObject(raw: string): string {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced?.[1]) return fenced[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

function buildGeminiInput(turns: AiTurn[]) {
  return turns.map((turn) =>
    turn.role === 'user'
      ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: turn.text }] }
      : { type: 'model_output' as const, content: [{ type: 'text' as const, text: turn.text }] },
  )
}

function logNimFallback(err: unknown): void {
  console.warn(`[ai] NIM falhou (${geminiStatus(err) || 'sem status'}); usando Gemini`)
}

export async function requestStructuredAi(request: StructuredAiRequest): Promise<unknown> {
  let primaryError: unknown
  if (hasNimKey()) {
    try {
      const raw = await requestNimStructured({
        model: resolveNimModel(),
        system: request.system,
        turns: request.turns,
        schemaName: request.schemaName,
        schema: request.schema,
        maxTokens: request.maxTokens,
      })
      return JSON.parse(extractFirstJsonObject(raw))
    } catch (err) {
      primaryError = err
      if (!process.env.GEMINI_API_KEY || !isProviderFallbackError(err)) throw err
      logNimFallback(err)
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    if (primaryError) throw primaryError
    throw new Error(missingAiKeyMessage())
  }

  const interaction = await createInteractionWithFallback((model) =>
    getGeminiClient().interactions.create(
      {
        model,
        input: buildGeminiInput(request.turns),
        system_instruction: request.system,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: request.schema,
        },
      },
      { timeout_ms: GEMINI_REQUEST_TIMEOUT_MS },
    ),
  )
  return JSON.parse(extractFirstJsonObject(interaction.output_text || '{}'))
}

interface GeminiTextEvent {
  event_type?: string
  delta?: { type?: string; text?: string }
}

async function* mapGeminiTextStream(stream: AsyncIterable<unknown>): AsyncGenerator<string> {
  for await (const raw of stream) {
    const event = raw as GeminiTextEvent
    if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
      yield event.delta.text
    }
  }
}

export async function openAiTextStream(request: TextAiRequest): Promise<AsyncIterable<string>> {
  let primaryError: unknown
  if (hasNimKey()) {
    try {
      return await openNimTextStream({
        model: resolveNimModel(),
        system: request.system,
        turns: request.turns,
        maxTokens: request.maxTokens,
      })
    } catch (err) {
      primaryError = err
      if (!process.env.GEMINI_API_KEY || !isProviderFallbackError(err)) throw err
      logNimFallback(err)
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    if (primaryError) throw primaryError
    throw new Error(missingAiKeyMessage())
  }

  const stream = await createInteractionWithFallback((model) =>
    getGeminiClient().interactions.create({
      model,
      input: buildGeminiInput(request.turns),
      system_instruction: request.system,
      generation_config: { thinking_level: 'low' },
      stream: true,
      store: false,
    }),
  )
  return mapGeminiTextStream(stream as AsyncIterable<unknown>)
}
