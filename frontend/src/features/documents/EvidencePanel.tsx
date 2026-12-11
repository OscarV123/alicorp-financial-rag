import { ArrowUpRight, BookOpen, FileText } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'
import type { PdfSelection, ResearchQuery } from '../../lib/types'
import { friendlyName } from '../../lib/catalog'

export function EvidencePanel({
  query,
  open,
  onOpenChange,
  onPdf,
}: {
  query?: ResearchQuery
  open: boolean
  onOpenChange: (value: boolean) => void
  onPdf: (selection: PdfSelection) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="evidence-dialog">
        <header className="border-b border-border p-6 pr-16">
          <div className="eyebrow flex items-center gap-2 text-primary">
            <BookOpen className="size-4" aria-hidden="true" />
            TRAZABILIDAD DOCUMENTAL
          </div>
          <DialogTitle className="mt-3 text-2xl font-semibold">
            Evidencias de la consulta
          </DialogTitle>
          <DialogDescription className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {query?.question || 'Selecciona una respuesta para consultar sus evidencias.'}
          </DialogDescription>
        </header>
        <div className="dialog-scroll space-y-4 p-5 sm:p-6">
          {query?.result?.evidences.map((evidence, index) => {
            const docId =
              typeof evidence.metadata.doc_id === 'string' ? evidence.metadata.doc_id : ''
            const page = Math.max(1, Number(evidence.metadata.page_number) || 1)
            return (
              <article
                key={`${evidence.chunk_id}-${index}`}
                className="evidence-card animate-enter rounded-2xl border border-border bg-surface p-5"
                style={{ animationDelay: `${Math.min(index, 4) * 45}ms` }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs font-medium tracking-wider text-primary">
                    EVIDENCIA {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {evidence.metadata.page_number ? `Pág. ${page}` : 'Página no indicada'}
                  </span>
                </div>
                <h3 className="flex items-start gap-2 text-base font-medium leading-relaxed">
                  <FileText
                    className="mt-1 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {docId ? friendlyName(docId) : 'Documento no identificado'}
                </h3>
                <details className="mt-4 text-sm">
                  <summary className="cursor-pointer py-2 font-medium text-muted-foreground hover:text-foreground">
                    Leer fragmento recuperado
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap border-l-2 border-border pl-4 leading-relaxed text-muted-foreground">
                    {evidence.text || 'El servidor no incluyó texto para esta evidencia.'}
                  </p>
                </details>
                {docId && (
                  <button
                    className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"
                    onClick={() => {
                      onOpenChange(false)
                      onPdf({ docId, page })
                    }}
                  >
                    Abrir documento original
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </button>
                )}
              </article>
            )
          })}
          {!query?.result?.evidences.length && (
            <p className="py-8 text-sm text-muted-foreground">
              Esta consulta no tiene evidencias asociadas.
            </p>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            La selección de fuentes corresponde únicamente a esta consulta. Verifica las citas en el
            PDF original (precisión aproximada: ±3 páginas).
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
