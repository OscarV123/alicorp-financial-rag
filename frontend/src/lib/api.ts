import type { QueryOptions, QueryResult } from './types'

export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL ||
  'https://alicorp-financial-rag-api.thankfulbush-6dc9a3bf.brazilsouth.azurecontainerapps.io'
export const normalizeQuestion = (value: string) => value.replace(/\s+/g, ' ').trim()

export function buildPdfUrl(docId: string, page = 1) {
  const pdfPath = `/abrir-pdf/${encodeURIComponent(docId)}.pdf`
  return `${API_BASE_URL}/pdfjs/web/viewer.html?file=${encodeURIComponent(pdfPath)}#page=${Math.max(1, Math.floor(Number(page) || 1))}`
}

export async function sendQuery(
  question: string,
  options: QueryOptions,
  signal: AbortSignal,
): Promise<QueryResult> {
  const explicitWhere: Record<string, string> = {}
  if (options.year) explicitWhere.year = options.year
  if (options.documentType) explicitWhere.document_type = options.documentType
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        question,
        top_k: options.topK,
        explicit_where: Object.keys(explicitWhere).length ? explicitWhere : null,
        mode: options.mode,
      }),
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error(
      'No se pudo conectar con el servidor. Comprueba tu conexión y vuelve a intentarlo.',
      { cause: error },
    )
  }
  if (response.status === 429) {
    const body = await response.json().catch(() => null)
    if (body?.detail === 'Too many requests per day')
      throw new Error(
        'Has alcanzado el límite de 70 consultas por día. Inténtalo de nuevo cuando se libere tu cuota diaria.',
      )
    throw new Error(
      'Has alcanzado el límite de consultas: 5 por minuto y 70 por día. Espera al menos un minuto antes de volver a intentarlo.',
    )
  }
  if (response.status === 422)
    throw new Error(
      'La consulta no es válida. Revisa la pregunta y los filtros e inténtalo de nuevo.',
    )
  if (!response.ok)
    throw new Error(
      'El servidor no pudo procesar la consulta. Tu pregunta se ha conservado para que puedas reintentar.',
    )
  const data: unknown = await response.json().catch(() => null)
  if (!isQueryResult(data))
    throw new Error('El servidor devolvió una respuesta no válida. Inténtalo de nuevo más tarde.')
  return data
}

function isQueryResult(value: unknown): value is QueryResult {
  if (
    !value ||
    typeof value !== 'object' ||
    !('answer' in value) ||
    typeof value.answer !== 'string' ||
    !('evidences' in value) ||
    !Array.isArray(value.evidences)
  )
    return false
  return value.evidences.every(
    (ev) =>
      ev &&
      typeof ev === 'object' &&
      typeof ev.text === 'string' &&
      typeof ev.chunk_id === 'string' &&
      ev.metadata &&
      typeof ev.metadata === 'object',
  )
}
