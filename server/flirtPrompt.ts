export const FLIRT_TONES = ['Romântico', 'Bem-humorado', 'Direto'] as const

export type FlirtTone = (typeof FLIRT_TONES)[number]

export interface FlirtSuggestion {
  tone: FlirtTone
  spanish: string
  pronunciationPt: string
  meaningPt: string
  tipPt: string
}

export interface FlirtSuggestResult {
  suggestions: FlirtSuggestion[]
  warningPt: string
}

export interface FlirtCountryContext {
  countryName: string
  dialect: string
  city: string
}

function cleanField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

export function buildFlirtSystemInstruction({
  countryName,
  dialect,
  city,
}: FlirtCountryContext): string {
  return [
    'Você é o consultor de flerte regional do Ruta Viva, especialista no espanhol da América Latina e da Espanha.',
    `Um aluno brasileiro quer flertar em ${countryName} (${city} — ${dialect}) e escreveu em português do Brasil a frase que gostaria de dizer.`,
    'Regras:',
    `- Entregue exatamente 3 sugestões naturais no espanhol autêntico de ${countryName}, uma para cada tom: ${FLIRT_TONES.map((t) => `"${t}"`).join(', ')}.`,
    `- Traduza a intenção, nunca palavra por palavra: a frase precisa soar como algo que um nativo falaria de verdade em ${city}.`,
    `- Use o tratamento, os diminutivos e as gírias locais de ${countryName} (${dialect}); ajuste gênero de adjetivos e pronomes ao contexto da frase.`,
    '- Mantenha cada frase curta, falável e respeitosa (até 160 caracteres), sem explicações dentro de "spanish".',
    '- "pronunciationPt" traz uma pronúncia aproximada para quem fala português do Brasil (ex.: "te KIÉ-ro mu-cho").',
    '- "meaningPt" traz simplesmente a tradução da frase "spanish" para o português do Brasil, sem explicações, comentários ou aspas.',
    '- "tipPt" dá uma dica cultural curta de por que a frase funciona no país ou o que evitar.',
    '- Se a frase original em português soar pesada, agressiva ou pouco natural culturalmente no país, escreva um alerta curto em "warningPt"; caso contrário, use string vazia.',
    '- Se a frase indicar o gênero da pessoa (ex.: "linda"), respeite-o; se for neutra, escolha a forma mais natural.',
    '- Não use markdown; responda somente no JSON do schema.',
  ].join('\n')
}

export function normalizeFlirtSuggestions(raw: unknown): FlirtSuggestResult {
  const record =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const warningPt = cleanField(record.warningPt, 320)
  const rawSuggestions = Array.isArray(record.suggestions) ? record.suggestions : []
  const seenTones = new Set<FlirtTone>()
  const suggestions: FlirtSuggestion[] = []

  for (const item of rawSuggestions) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const tone = FLIRT_TONES.find((candidate) => candidate === cleanField(rec.tone, 30))
    const spanish = cleanField(rec.spanish, 240)
    if (!tone || !spanish || seenTones.has(tone)) continue
    seenTones.add(tone)
    suggestions.push({
      tone,
      spanish,
      pronunciationPt: cleanField(rec.pronunciationPt, 180),
      meaningPt: cleanField(rec.meaningPt, 220),
      tipPt: cleanField(rec.tipPt, 320),
    })
    if (suggestions.length === FLIRT_TONES.length) break
  }

  return { suggestions, warningPt }
}
