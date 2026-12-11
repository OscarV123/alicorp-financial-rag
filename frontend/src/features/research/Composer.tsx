import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, Lightbulb, LoaderCircle, SlidersHorizontal } from 'lucide-react'
import { normalizeQuestion } from '../../lib/api'
import { suggestions } from '../../lib/catalog'
import type { QueryOptions } from '../../lib/types'
import { Button } from '../../components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'
import { Filters } from './Filters'
import './composer.css'

interface ComposerProps {
  question: string
  onQuestion: (question: string) => void
  options: QueryOptions
  onOptions: (options: QueryOptions) => void
  isSending: boolean
  onSubmit: () => void
}

export function Composer({
  question,
  onQuestion,
  options,
  onOptions,
  isSending,
  onSubmit,
}: ComposerProps) {
  const [expanded, setExpanded] = useState(false)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const count = normalizeQuestion(question).length
  const filterCount = Number(!!options.year) + Number(!!options.documentType)

  useLayoutEffect(() => {
    const input = textarea.current
    if (!input) return
    const resize = () => {
      input.style.height = 'auto'
      input.style.height = input.scrollHeight + 'px'
    }
    resize()
    window.addEventListener('resize', resize)
    window.visualViewport?.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      window.visualViewport?.removeEventListener('resize', resize)
    }
  }, [question])

  return (
    <>
      <form
        className="composer glass"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <div className="composer-input-row">
          <label htmlFor="question" className="sr-only">
            Tu pregunta de investigación
          </label>
          <textarea
            ref={textarea}
            id="question"
            value={question}
            maxLength={500}
            rows={1}
            placeholder="Escribe tu consulta sobre Alicorp…"
            aria-describedby="query-hint query-count"
            onChange={(event) => onQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing &&
                !matchMedia('(pointer: coarse)').matches
              ) {
                event.preventDefault()
                onSubmit()
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="submit-query"
            disabled={!count || isSending}
            aria-label={isSending ? 'Consultando' : 'Investigar'}
            title={isSending ? 'Consulta en curso' : 'Enviar consulta'}
          >
            {isSending ? <LoaderCircle className="animate-spin" /> : <ArrowUp />}
          </Button>
        </div>
        <div className="composer-toolbar">
          <div className="flex min-w-0 items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="composer-tool"
              aria-haspopup="dialog"
              aria-expanded={expanded}
              onClick={() => setExpanded(true)}
            >
              <SlidersHorizontal />
              Filtros{filterCount > 0 && <span className="filter-count">{filterCount}</span>}
            </Button>
            <span className="composer-settings">
              {options.mode === 'strict' ? 'Estricto' : 'Explicativo'}
              <span>·</span>
              {options.topK} evidencias
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="composer-tool"
              disabled={isSending}
              aria-label="Sugerir una pregunta"
              title="Sugerir una pregunta"
              onClick={() => {
                onQuestion(suggestions[Math.floor(Math.random() * suggestions.length)].question)
                textarea.current?.focus({ preventScroll: true })
              }}
            >
              <Lightbulb />
            </Button>
            <span id="query-count" className="query-count">
              {count}/500
            </span>
          </div>
        </div>
        <span id="query-hint" className="sr-only">
          Máximo 500 caracteres. Cada consulta es independiente. Enter envía en escritorio; Shift y
          Enter crea una línea.
        </span>
      </form>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="filters-dialog">
          <header className="px-5 pt-5 pr-16">
            <DialogTitle className="text-lg font-semibold">Ajustes de consulta</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              Se aplican a la próxima pregunta.
            </DialogDescription>
          </header>
          <div className="dialog-scroll px-5">
            <Filters value={options} onChange={onOptions} disabled={isSending} />
          </div>
          <footer className="flex justify-end border-t border-border px-5 py-3">
            <Button onClick={() => setExpanded(false)}>Listo</Button>
          </footer>
        </DialogContent>
      </Dialog>
    </>
  )
}
