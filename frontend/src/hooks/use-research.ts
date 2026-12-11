import { useEffect, useRef, useState } from 'react'
import { normalizeQuestion, sendQuery } from '../lib/api'
import type { QueryOptions, ResearchQuery } from '../lib/types'

export const defaultOptions: QueryOptions = { year: '', documentType: '', mode: 'strict', topK: 5 }

export function useResearch() {
  const [queries, setQueries] = useState<ResearchQuery[]>([])
  const [options, setOptions] = useState<QueryOptions>(defaultOptions)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  function submit(raw: string) {
    const question = normalizeQuestion(raw)
    if (!question || question.length > 500 || pending.current) return null
    const controller = new AbortController()
    pending.current = controller
    const id = crypto.randomUUID()
    const snapshot = { ...options }
    setQueries((previous) => [...previous, { id, question, options: snapshot, status: 'loading' }])
    return runQuery(id, question, snapshot, controller)
  }

  async function runQuery(
    id: string,
    question: string,
    snapshot: QueryOptions,
    controller: AbortController,
  ) {
    try {
      const result = await sendQuery(question, snapshot, controller.signal)
      setQueries((previous) =>
        previous.map((query) =>
          query.id === id ? { ...query, status: 'success', result } : query,
        ),
      )
      setSelectedId(id)
      return true
    } catch (error) {
      if (!controller.signal.aborted) {
        setQueries((previous) =>
          previous.map((query) =>
            query.id === id
              ? {
                  ...query,
                  status: 'error',
                  error: error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
                }
              : query,
          ),
        )
      }
      return false
    } finally {
      if (pending.current === controller) pending.current = null
    }
  }

  return {
    queries,
    options,
    setOptions,
    submit,
    selectedId,
    setSelectedId,
    selectedQuery: queries.find((query) => query.id === selectedId),
    isSending: queries.some((query) => query.status === 'loading'),
  }
}
