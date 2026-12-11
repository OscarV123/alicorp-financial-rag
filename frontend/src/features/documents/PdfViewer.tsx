import { useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'
import { Button } from '../../components/ui/button'
import { buildPdfUrl } from '../../lib/api'
import { friendlyName } from '../../lib/catalog'
import type { PdfSelection } from '../../lib/types'

export function PdfViewer({
  selection,
  onClose,
}: {
  selection: PdfSelection | null
  onClose: () => void
}) {
  return (
    <Dialog
      open={!!selection}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="pdf-dialog">
        {selection && (
          <PdfReader key={`${selection.docId}-${selection.page}`} selection={selection} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PdfReader({ selection }: { selection: PdfSelection }) {
  const [page, setPage] = useState(selection.page)
  const [draftPage, setDraftPage] = useState(String(selection.page))
  const navigate = (next: number) => {
    const value = Math.max(1, Math.floor(next) || 1)
    setPage(value)
    setDraftPage(String(value))
  }
  const url = buildPdfUrl(selection.docId, page)
  return (
    <>
      <header className="border-b border-border p-4 pr-16 sm:p-5 sm:pr-20">
        <DialogTitle className="flex items-center gap-3 text-base font-medium">
          <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <span>{friendlyName(selection.docId)}</span>
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm text-muted-foreground">
          Visor PDF.js del documento original · Página solicitada: {page}
        </DialogDescription>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            navigate(Number(draftPage))
          }}
          className="flex items-center gap-1"
        >
          <Button
            variant="ghost"
            type="button"
            size="icon"
            aria-label="Página anterior"
            disabled={page <= 1}
            onClick={() => navigate(page - 1)}
          >
            <ArrowLeft />
          </Button>
          <label htmlFor="pdf-page" className="text-sm text-muted-foreground">
            Página
          </label>
          <input
            id="pdf-page"
            className="mx-2 min-h-11 w-16 rounded-lg border border-border bg-surface px-2 text-center font-mono text-sm"
            type="number"
            min={1}
            value={draftPage}
            onChange={(event) => setDraftPage(event.target.value)}
          />
          <Button variant="outline" size="sm" type="submit">
            Ir
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label="Página siguiente"
            onClick={() => navigate(page + 1)}
          >
            <ArrowRight />
          </Button>
        </form>
        <Button asChild variant="outline" size="sm">
          <a href={url} target="_blank" rel="noopener noreferrer">
            <ExternalLink />
            Abrir en otra pestaña
          </a>
        </Button>
      </div>
      <iframe
        className="min-h-0 w-full flex-1 border-0 bg-muted"
        src={url}
        title={`PDF: ${friendlyName(selection.docId)}, página ${page}`}
        referrerPolicy="no-referrer"
      />
      <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Si el visor no carga, abre el documento en otra pestaña. El servicio de documentos limita el
        acceso a 30 solicitudes por minuto y 500 por día.
      </p>
    </>
  )
}
