import { BookOpen, CircleAlert, FileSearch, LoaderCircle, RotateCcw } from 'lucide-react'
import type { PdfSelection, ResearchQuery } from '../../lib/types'
import { Button } from '../../components/ui/button'
import { AnswerContent } from './AnswerContent'
import './conversation.css'

export function ResearchResult({
  query,
  index,
  onEvidence,
  onPdf,
  onRetry,
  isSending,
}: {
  query: ResearchQuery
  index: number
  onEvidence: () => void
  onPdf: (selection: PdfSelection) => void
  onRetry: () => void
  isSending: boolean
}) {
  return (
    <article
      id={'research-' + query.id}
      className="research-exchange animate-enter"
      aria-labelledby={'query-' + query.id}
      aria-busy={query.status === 'loading'}
    >
      <header className="question-message">
        <div className="question-context">
          <span>Consulta {index + 1}</span>
          <span>·</span>
          <span>{query.options.mode === 'strict' ? 'Estricto' : 'Explicativo'}</span>
          {query.options.year && (
            <>
              <span>·</span>
              <span>{query.options.year}</span>
            </>
          )}
          {query.options.documentType && (
            <>
              <span>·</span>
              <span>{query.options.documentType}</span>
            </>
          )}
        </div>
        <h2 id={'query-' + query.id}>{query.question}</h2>
      </header>
      <div className="assistant-message">
        <div className="assistant-label">
          <span className="assistant-symbol">
            <FileSearch className="size-4" aria-hidden="true" />
          </span>
          Alicorp Financial RAG
        </div>
        {query.status === 'loading' && (
          <div role="status" className="query-loading">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            <p>Consultando los documentos</p>
          </div>
        )}
        {query.status === 'error' && (
          <div role="alert" className="query-error">
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <h3 className="font-medium">No se pudo completar la consulta</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{query.error}</p>
              <Button variant="outline" className="mt-3" disabled={isSending} onClick={onRetry}>
                <RotateCcw />
                Recuperar pregunta
              </Button>
            </div>
          </div>
        )}
        {query.status === 'success' && query.result && (
          <>
            <AnswerContent answer={query.result.answer} onPdf={onPdf} />
            <div className="answer-sources">
              {query.result.evidences.length > 0 ? (
                <Button variant="ghost" className="evidence-action" onClick={onEvidence}>
                  <BookOpen />
                  Explorar evidencias
                  <span className="evidence-total">{query.result.evidences.length}</span>
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No se recuperaron evidencias para esta consulta.
                </p>
              )}
              <span className="text-xs text-muted-foreground">Citas aproximadas: ±3 páginas.</span>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
