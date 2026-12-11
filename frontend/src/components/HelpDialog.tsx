import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  FileText,
  Gauge,
  Layers,
  ShieldCheck,
} from 'lucide-react'
import { useId, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { documents } from '../lib/catalog'
import { SocialLinks } from './SocialLinks'
import './help.css'

export function HelpDialog({
  open,
  onOpenChange,
  welcome,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  welcome: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="help-dialog">
        <header className="help-header">
          <span className="help-symbol">
            <CircleHelp className="size-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="text-lg font-semibold">Acerca de la aplicación</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              Consultas sobre documentos públicos de Alicorp.
            </DialogDescription>
          </div>
        </header>
        <div className="dialog-scroll help-body">
          <ul className="help-facts">
            <li>
              <ShieldCheck aria-hidden="true" />
              <p>
                <strong>La IA puede cometer errores.</strong> Verifica las fuentes: las citas pueden
                desviarse hasta ±3 páginas.
              </p>
            </li>
            <li>
              <Layers aria-hidden="true" />
              <p>
                <strong>Consultas independientes.</strong> Sin multiturno ni memoria de
                conversación. Incluye el contexto en cada pregunta.
              </p>
            </li>
            <li>
              <Gauge aria-hidden="true" />
              <p>
                <strong>5 consultas por minuto y 70 por día.</strong> Hasta 500 caracteres por
                pregunta. Límites aplicados por el servidor.
              </p>
            </li>
          </ul>
          <IndexedDocuments />
          <div className="help-project">
            <div className="help-author">
              <span>
                Desarrollado por <strong>Oscar Valderrama</strong>
              </span>
              <SocialLinks />
            </div>
            <a
              href="https://github.com/OscarV123/image-classification-resnet18"
              target="_blank"
              rel="noopener noreferrer"
            >
              Otro proyecto: image-classification-resnet18
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
        <footer className="help-action">
          <Button className="w-full" onClick={() => onOpenChange(false)}>
            {welcome ? 'Empezar a investigar' : 'Entendido'}
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  )
}

function IndexedDocuments() {
  const [expanded, setExpanded] = useState(false)
  const contentId = useId()
  return (
    <div className="indexed-documents">
      <button
        className="indexed-documents-toggle"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((value) => !value)}
      >
        <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        Ocho documentos indexados · 2022–2024
      </button>
      <div
        id={contentId}
        className="indexed-documents-content"
        data-expanded={expanded}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div className="indexed-documents-clip">
          <ul>
            {documents.map((doc) => (
              <li key={doc.id}>
                <FileText className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {doc.title} · {doc.period} ({doc.year})
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
