import type express from 'express'
import type { Request, Response } from 'express'
import type { GoogleGenAI } from '@google/genai'
import {
  buildFlirtSystemInstruction,
  FLIRT_TONES,
  normalizeFlirtSuggestions,
} from './flirtPrompt.ts'
import {
  createGeminiClient,
  createInteractionWithFallback,
  GEMINI_REQUEST_TIMEOUT_MS,
  getGeminiErrorInfo,
} from './gemini.ts'

interface ChatMessageInput {
  role: 'user' | 'assistant'
  text: string
}

interface NativeChatBody {
  countryName: string
  dialect: string
  city: string
  personaName: string
  personaRole: string
  scenarioTitle: string
  scenarioGoal: string
  level: string
  history: ChatMessageInput[]
  message: string
}

interface TutorChatBody {
  countryName: string
  dialect: string
  level: string
  contextLabel?: string
  history: ChatMessageInput[]
  message: string
}

interface GenerateExercisesBody {
  countryId: string
  countryName: string
  dialect: string
  city: string
  level: string
  slangHints: string[]
}

interface FlirtSuggestBody {
  countryName: string
  dialect: string
  city: string
  phrase: string
}

let aiClient: GoogleGenAI | null = null

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = createGeminiClient(process.env.GEMINI_API_KEY)
  }
  return aiClient
}

function getApiErrorInfo(err: unknown): { status: number; message: string } {
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        'A chave GEMINI_API_KEY não está configurada no ambiente. Verifique o painel Settings > Secrets.',
    }
  }
  return getGeminiErrorInfo(err)
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

function sanitizeHistory(raw: unknown, maxItems = 16): ChatMessageInput[] {
  if (!Array.isArray(raw)) return []
  const out: ChatMessageInput[] = []
  for (const item of raw.slice(-maxItems)) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const role = rec.role === 'assistant' ? 'assistant' : rec.role === 'user' ? 'user' : null
    const text = sanitizeText(rec.text, 2000)
    if (role && text) {
      out.push({ role, text })
    }
  }
  return out
}

function buildConversationInput(history: ChatMessageInput[], currentMessage: string) {
  return [
    ...history.map((m) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] },
    ),
    { type: 'user_input' as const, content: [{ type: 'text' as const, text: currentMessage }] },
  ]
}

function extractFirstJsonObject(raw: string): string {
  const trimmed = raw.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced?.[1]) return fenced[1].trim()
  const start = trimmed.indexOf('{')
  const end = trimmed.lastIndexOf('}')
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1)
  return trimmed
}

export function registerAiRoutes(app: express.Express): void {
  app.post('/api/chat/tutor', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<TutorChatBody>
    const message = sanitizeText(body.message, 1500)
    if (!message) {
      res.status(400).json({ error: 'Digite uma dúvida antes de enviar.' })
      return
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'A chave GEMINI_API_KEY não está configurada no ambiente. Verifique o painel Settings > Secrets.',
      })
      return
    }

    const countryName = sanitizeText(body.countryName, 80) || 'Argentina'
    const dialect = sanitizeText(body.dialect, 120) || 'Rioplatense'
    const level = sanitizeText(body.level, 40) || 'Iniciante'
    const contextLabel = sanitizeText(body.contextLabel, 240)
    const history = sanitizeHistory(body.history, 14)

    const systemInstruction = [
      'Você é o Tutor de Espanhol do Ruta Viva, um professor brasileiro-hispânico direto, acolhedor e especialista nas variantes regionais da língua espanhola.',
      `O aluno fala português do Brasil e está estudando atualmente: ${countryName} (${dialect}), nível ${level}.`,
      contextLabel ? `Contexto atual da tela do aluno: ${contextLabel}.` : '',
      'Regras de resposta:',
      '- Responda sempre em português claro e natural, trazendo os exemplos em espanhol com aspas ou destaque.',
      '- Sempre que útil, compare como se diz no país selecionado versus em outros países hispânicos (ex.: Argentina vs. México vs. Espanha) e alerte sobre falsos cognatos para brasileiros.',
      '- Se o aluno enviar uma frase em espanhol pedindo correção, mostre primeiro a versão mais natural para o país escolhido e explique de forma curta o motivo da mudança.',
      "- Mantenha respostas objetivas, escaneáveis e bem organizadas (use parágrafos curtos e tópicos com '- '). Não use cabeçalhos gigantes (#) nem tabelas markdown complexas.",
      '- No final, se fizer sentido, sugira 1 pergunta rápida ou microdesafio para fixar.',
    ]
      .filter(Boolean)
      .join('\n')

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders?.()

    let closed = false
    req.on('close', () => {
      closed = true
    })

    try {
      const stream = await createInteractionWithFallback((model) =>
        getAiClient().interactions.create({
          model,
          input: buildConversationInput(history, message),
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          stream: true,
          store: false,
        }),
      )

      for await (const event of stream) {
        if (closed) break
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`)
        }
      }

      if (!closed) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
        res.end()
      }
    } catch (err) {
      console.error('Tutor streaming error:', err)
      const { message: userMessage } = getApiErrorInfo(err)
      if (!closed) {
        res.write(`data: ${JSON.stringify({ error: userMessage })}\n\n`)
        res.end()
      }
    }
  })

  app.post('/api/chat/native', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<NativeChatBody>
    const message = sanitizeText(body.message, 1200)
    if (!message) {
      res.status(400).json({ error: 'Escreva sua mensagem para continuar a conversa.' })
      return
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'A chave GEMINI_API_KEY não está configurada no ambiente. Verifique o painel Settings > Secrets.',
      })
      return
    }

    const countryName = sanitizeText(body.countryName, 80) || 'Argentina'
    const dialect = sanitizeText(body.dialect, 120) || 'Rioplatense'
    const city = sanitizeText(body.city, 80) || 'Buenos Aires'
    const personaName = sanitizeText(body.personaName, 80) || 'Camila'
    const personaRole = sanitizeText(body.personaRole, 120) || 'Barista em café local'
    const scenarioTitle = sanitizeText(body.scenarioTitle, 140) || 'Pedir um café'
    const scenarioGoal = sanitizeText(body.scenarioGoal, 240) || 'Conversar de forma natural'
    const level = sanitizeText(body.level, 40) || 'Iniciante'
    const history = sanitizeHistory(body.history, 14)

    const systemInstruction = [
      `Você interpreta ${personaName}, ${personaRole} em ${city}, ${countryName}.`,
      `Fale estritamente no espanhol natural de ${countryName} (${dialect}), usando expressões locais autênticas, vocabulário típico e o tratamento apropriado (ex.: voseo na Argentina, ustedes/diminutivos no México, vosotros/vale na Espanha, usted afetuoso na Colômbia, -po/cachai no Chile, pata/palta no Peru).`,
      `Cenário: "${scenarioTitle}". Objetivo do aluno: ${scenarioGoal}. Nível do aluno: ${level}.`,
      'Regras:',
      "- Mantenha a fala em 'reply' curta, natural e acolhedora (1 a 3 frases), como um nativo real falando.",
      "- Em 'translationPt', forneça a tradução natural da sua fala para português do Brasil.",
      "- Em 'slangNotes', liste de 0 a 3 expressões ou palavras regionais que você usou nesta fala, com significado curto em português.",
      "- Em 'suggestedReplies', sugira 3 respostas curtas em espanhol regional que o aluno poderia usar para continuar o diálogo.",
      "- Em 'feedbackPt', dê um elogio ou dica gentil de 1 frase em português sobre a última mensagem do aluno (corrigindo erro claro de gramática ou sugerindo uma forma mais local; se estiver ótima, reforce o que ficou bom).",
      '- Responda APENAS no formato JSON especificado.',
    ].join('\n')

    try {
      const interaction = await createInteractionWithFallback((model) =>
        getAiClient().interactions.create(
          {
            model,
            input: buildConversationInput(history, message),
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  reply: { type: 'string' },
                  translationPt: { type: 'string' },
                  slangNotes: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        term: { type: 'string' },
                        meaningPt: { type: 'string' },
                      },
                      required: ['term', 'meaningPt'],
                    },
                  },
                  suggestedReplies: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  feedbackPt: { type: 'string' },
                },
                required: [
                  'reply',
                  'translationPt',
                  'slangNotes',
                  'suggestedReplies',
                  'feedbackPt',
                ],
              },
            },
          },
          { timeout_ms: GEMINI_REQUEST_TIMEOUT_MS },
        ),
      )

      const jsonText = extractFirstJsonObject(interaction.output_text || '{}')
      const parsed = JSON.parse(jsonText) as {
        reply?: string
        translationPt?: string
        slangNotes?: Array<{ term: string; meaningPt: string }>
        suggestedReplies?: string[]
        feedbackPt?: string
      }

      if (!parsed.reply) {
        throw new Error('Resposta vazia do modelo')
      }

      res.json({
        reply: parsed.reply,
        translationPt: parsed.translationPt ?? '',
        slangNotes: Array.isArray(parsed.slangNotes) ? parsed.slangNotes.slice(0, 3) : [],
        suggestedReplies: Array.isArray(parsed.suggestedReplies)
          ? parsed.suggestedReplies.slice(0, 3)
          : [],
        feedbackPt: parsed.feedbackPt ?? '',
      })
    } catch (err) {
      console.error('Native chat error:', err)
      const info = getApiErrorInfo(err)
      res.status(info.status).json({ error: info.message })
    }
  })

  app.post('/api/flirt/suggest', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<FlirtSuggestBody>
    const phrase = sanitizeText(body.phrase, 400)
    if (!phrase) {
      res.status(400).json({ error: 'Escreva em português a frase que você quer dizer.' })
      return
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'A chave GEMINI_API_KEY não está configurada no ambiente. Verifique o painel Settings > Secrets.',
      })
      return
    }

    const countryName = sanitizeText(body.countryName, 80) || 'Argentina'
    const dialect = sanitizeText(body.dialect, 120) || 'Rioplatense'
    const city = sanitizeText(body.city, 80) || 'Buenos Aires'

    try {
      const interaction = await createInteractionWithFallback((model) =>
        getAiClient().interactions.create(
          {
            model,
            input: `Frase em português que o aluno quer dizer para flertar: "${phrase}"`,
            system_instruction: buildFlirtSystemInstruction({ countryName, dialect, city }),
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  suggestions: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        tone: { type: 'string', enum: [...FLIRT_TONES] },
                        spanish: { type: 'string' },
                        pronunciationPt: { type: 'string' },
                        meaningPt: { type: 'string' },
                        tipPt: { type: 'string' },
                      },
                      required: ['tone', 'spanish', 'pronunciationPt', 'meaningPt', 'tipPt'],
                    },
                  },
                  warningPt: { type: 'string' },
                },
                required: ['suggestions', 'warningPt'],
              },
            },
          },
          { timeout_ms: GEMINI_REQUEST_TIMEOUT_MS },
        ),
      )

      const jsonText = extractFirstJsonObject(interaction.output_text || '{}')
      const parsed = JSON.parse(jsonText) as unknown
      const result = normalizeFlirtSuggestions(parsed)
      if (result.suggestions.length === 0) {
        throw new Error('Nenhuma sugestão de flerte válida retornada')
      }

      res.json(result)
    } catch (err) {
      console.error('Flirt suggestion error:', err)
      const info = getApiErrorInfo(err)
      res.status(info.status).json({ error: info.message })
    }
  })

  app.post('/api/exercises/generate', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<GenerateExercisesBody>
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'A chave GEMINI_API_KEY não está configurada no ambiente. Verifique o painel Settings > Secrets.',
      })
      return
    }

    const countryId = sanitizeText(body.countryId, 16) || 'ar'
    const countryName = sanitizeText(body.countryName, 80) || 'Argentina'
    const dialect = sanitizeText(body.dialect, 120) || 'Rioplatense'
    const city = sanitizeText(body.city, 80) || 'Buenos Aires'
    const level = sanitizeText(body.level, 40) || 'Iniciante'
    const slangHints = Array.isArray(body.slangHints)
      ? body.slangHints
          .map((s) => sanitizeText(s, 40))
          .filter(Boolean)
          .slice(0, 8)
      : []

    const systemInstruction = [
      `Crie exatamente 3 exercícios práticos e autênticos de espanhol focado em ${countryName} (${city} — ${dialect}) para um aluno brasileiro de nível ${level}.`,
      slangHints.length > 0 ? `Você pode explorar expressões como: ${slangHints.join(', ')}.` : '',
      "Tipos permitidos para 'kind': 'choice' (múltipla escolha de vocabulário/gíria/contexto) ou 'false-friend' (falso cognato para brasileiros).",
      "Todos os enunciados ('prompt'), contexto ('context'), e explicações ('explanationPt') devem ser escritos em português do Brasil claro.",
      "Em 'options', forneça exatamente 4 alternativas distintas e plausíveis.",
      "Em 'correctAnswer', coloque exatamente uma das strings presentes em 'options'.",
      "Em 'focusTerm', indique a palavra/expressão em espanhol trabalhada.",
      'Responda APENAS com o JSON no formato especificado.',
    ]
      .filter(Boolean)
      .join('\n')

    try {
      const interaction = await createInteractionWithFallback((model) =>
        getAiClient().interactions.create(
          {
            model,
            input: `Gere 3 novos exercícios inéditos do dia para praticar espanhol de ${countryName}.`,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  exercises: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        kind: { type: 'string', enum: ['choice', 'false-friend'] },
                        focusTerm: { type: 'string' },
                        prompt: { type: 'string' },
                        context: { type: 'string' },
                        options: { type: 'array', items: { type: 'string' } },
                        correctAnswer: { type: 'string' },
                        explanationPt: { type: 'string' },
                      },
                      required: [
                        'kind',
                        'focusTerm',
                        'prompt',
                        'context',
                        'options',
                        'correctAnswer',
                        'explanationPt',
                      ],
                    },
                  },
                },
                required: ['exercises'],
              },
            },
          },
          { timeout_ms: GEMINI_REQUEST_TIMEOUT_MS },
        ),
      )

      const jsonText = extractFirstJsonObject(interaction.output_text || '{}')
      const parsed = JSON.parse(jsonText) as {
        exercises?: Array<{
          kind: 'choice' | 'false-friend'
          focusTerm: string
          prompt: string
          context: string
          options: string[]
          correctAnswer: string
          explanationPt: string
        }>
      }

      const valid = (parsed.exercises ?? [])
        .filter(
          (ex) =>
            ex &&
            typeof ex.prompt === 'string' &&
            Array.isArray(ex.options) &&
            ex.options.length === 4 &&
            ex.options.includes(ex.correctAnswer),
        )
        .slice(0, 3)
        .map((ex, idx) => ({
          id: `ai-${countryId}-${Date.now()}-${idx}`,
          countryId,
          kind: ex.kind === 'false-friend' ? 'false-friend' : 'choice',
          difficulty: level,
          focusTerm: ex.focusTerm,
          prompt: ex.prompt,
          context: ex.context,
          options: ex.options,
          correctAnswer: ex.correctAnswer,
          explanationPt: ex.explanationPt,
          xp: 15,
        }))

      if (valid.length === 0) {
        throw new Error('Nenhum exercício válido retornado')
      }

      res.json({ exercises: valid })
    } catch (err) {
      console.error('Exercise generation error:', err)
      const info = getApiErrorInfo(err)
      res.status(info.status).json({ error: info.message })
    }
  })
}
