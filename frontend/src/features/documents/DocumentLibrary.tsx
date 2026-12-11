import { NativeSelect } from '../../components/ui/native-select'
import { useState } from 'react'
import { ArrowUpRight, FileText, Library, Search } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog'
import { documents } from '../../lib/catalog'
import type { PdfSelection } from '../../lib/types'
import './library.css'

export function DocumentLibrary({
  open,
  onOpenChange,
  onPdf,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  onPdf: (selection: PdfSelection) => void
}) {
  const [search, setSearch] = useState('')
  const [year, setYear] = useState('')
  const filtered = documents.filter(
    (doc) =>
      (!year || doc.year === year) &&
      `${doc.title} ${doc.period} ${doc.year}`
        .toLocaleLowerCase('es')
        .includes(search.toLocaleLowerCase('es')),
  )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="library-dialog">
        <div className="border-b border-border p-6 pr-16 sm:p-8">
          <span className="eyebrow flex items-center gap-2 text-primary">
            <Library className="size-4" aria-hidden="true" />
            FUENTES PÚBLICAS
          </span>
          <DialogTitle className="mt-3 text-2xl font-semibold tracking-tight">
            Biblioteca documental
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Los ocho documentos indexados. Abre una fuente para explorar su contenido original.
          </DialogDescription>
        </div>
        <div className="dialog-scroll p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap gap-3">
            <label className="library-search">
              <span className="sr-only">Buscar documentos</span>
              <Search className="library-search-icon" aria-hidden="true" />
              <input
                className="select-input library-search-input"
                placeholder="Buscar por nombre o período"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              <span className="sr-only">Año del catálogo</span>
              <NativeSelect
                className="select-input w-auto"
                value={year}
                onChange={(event) => setYear(event.target.value)}
              >
                <option value="">Todos los años</option>
                {['2024', '2023', '2022'].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </NativeSelect>
            </label>
          </div>
          <div className="mb-3 flex justify-between text-sm text-muted-foreground">
            <span>Documentos disponibles</span>
            <span aria-live="polite" className="font-mono">
              {filtered.length} / {documents.length}
            </span>
          </div>
          <ul className="divide-y divide-border">
            {filtered.map((doc) => (
              <li key={doc.id}>
                <button
                  className="library-document group flex w-full items-center gap-4 rounded-xl py-5 text-left hover:bg-accent sm:px-3"
                  onClick={() => {
                    onOpenChange(false)
                    onPdf({ docId: doc.id, page: 1 })
                  }}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium">{doc.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{doc.period}</span>
                  </span>
                  <span className="font-mono text-sm text-muted-foreground">{doc.year}</span>
                  <ArrowUpRight
                    className="hidden size-4 text-muted-foreground group-hover:text-primary sm:block"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
          {!filtered.length && (
            <p role="status" className="py-12 text-center text-muted-foreground">
              No hay documentos que coincidan. Prueba otro nombre o año.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
