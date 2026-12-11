import { useState } from 'react'
import { ArrowDown, CircleHelp, Library, ScanLine, SunMoon } from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { HelpDialog } from './components/HelpDialog'
import { ThemeSelector } from './components/ThemeSelector'
import { Button } from './components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './components/ui/dialog'
import { useTheme } from './hooks/use-theme'
import { useResearch } from './hooks/use-research'
import { useConversationScroll } from './hooks/use-conversation-scroll'
import { useViewportHeight } from './hooks/use-viewport-height'
import { Composer } from './features/research/Composer'
import { ResearchResult } from './features/research/ResearchResult'
import { DocumentLibrary } from './features/documents/DocumentLibrary'
import { EvidencePanel } from './features/documents/EvidencePanel'
import { PdfViewer } from './features/documents/PdfViewer'
import { ResearchWelcome } from './features/research/ResearchWelcome'
import type { PdfSelection } from './lib/types'

export default function App() {
  const theme = useTheme()
  const research = useResearch()
  const {
    viewport: viewportRef,
    onScroll,
    showJump,
    jumpToEnd,
    prepareSubmission,
  } = useConversationScroll(research.queries)
  useViewportHeight()
  const [question, setQuestion] = useState('')
  const [helpOpen, setHelpOpen] = useState(true)
  const [welcome, setWelcome] = useState(true)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [evidenceOpen, setEvidenceOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [pdf, setPdf] = useState<PdfSelection | null>(null)

  const fillQuestion = (value: string) => {
    setQuestion(value)
    document.getElementById('question')?.focus({ preventScroll: true })
  }
  const submit = () => {
    // Acceptance captures the question/options and locks duplicate submissions synchronously.
    const request = research.submit(question)
    if (!request) return
    prepareSubmission()
    setQuestion('')
    document.getElementById('question')?.focus({ preventScroll: true })
  }
  const showHelp = () => {
    setWelcome(false)
    setHelpOpen(true)
  }

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Saltar al contenido
      </a>
      <Sidebar
        appearance={theme.appearance}
        onAppearance={theme.setAppearance}
        onDocuments={() => setLibraryOpen(true)}
        onHelp={showHelp}
      />
      <div className="app-main">
        <header className="workspace-header">
          <div className="flex min-w-0 items-center gap-3">
            <ScanLine className="size-5 shrink-0 text-primary lg:hidden" aria-hidden="true" />
            <h1 className="text-sm font-semibold sm:text-base">Consulta financiera</h1>
            <span className="hidden border-l border-border pl-3 text-sm text-muted-foreground md:block">
              Alicorp · 2022–2024
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Explorar biblioteca"
              title="Biblioteca documental"
              onClick={() => setLibraryOpen(true)}
            >
              <Library />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ayuda y limitaciones"
              title="Acerca de la aplicación"
              onClick={showHelp}
            >
              <CircleHelp />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Apariencia"
              title="Apariencia"
              onClick={() => setAppearanceOpen(true)}
            >
              <SunMoon />
            </Button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="conversation-main">
          <div className="conversation-stage">
            <div
              ref={viewportRef}
              onScroll={onScroll}
              className="conversation-scroll"
              role="region"
              aria-label="Consultas independientes"
              tabIndex={0}
            >
              {research.queries.length === 0 ? (
                <ResearchWelcome onQuestion={fillQuestion} />
              ) : (
                <div className="conversation-thread" aria-label="Consultas de esta sesión">
                  {research.queries.map((query, index) => (
                    <ResearchResult
                      key={query.id}
                      query={query}
                      index={index}
                      isSending={research.isSending}
                      onPdf={setPdf}
                      onEvidence={() => {
                        research.setSelectedId(query.id)
                        setEvidenceOpen(true)
                      }}
                      onRetry={() => {
                        research.setOptions({ ...query.options })
                        fillQuestion(query.question)
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            {showJump && research.queries.length > 0 && (
              <Button
                variant="outline"
                size="icon"
                className="jump-to-end glass"
                aria-label="Ir al final de las consultas"
                title="Ir al final de las consultas"
                onClick={jumpToEnd}
              >
                <ArrowDown />
              </Button>
            )}
          </div>
          <div className="composer-dock">
            <Composer
              question={question}
              onQuestion={setQuestion}
              options={research.options}
              onOptions={research.setOptions}
              isSending={research.isSending}
              onSubmit={() => {
                void submit()
              }}
            />
            <p className="composer-disclosure">
              Cada consulta es independiente.
              <button onClick={showHelp}>Verifica las fuentes y las citas.</button>
            </p>
          </div>
        </main>
      </div>
      <HelpDialog open={helpOpen} welcome={welcome} onOpenChange={setHelpOpen} />
      <DocumentLibrary open={libraryOpen} onOpenChange={setLibraryOpen} onPdf={setPdf} />
      <EvidencePanel
        open={evidenceOpen}
        onOpenChange={setEvidenceOpen}
        query={research.selectedQuery}
        onPdf={setPdf}
      />
      <PdfViewer selection={pdf} onClose={() => setPdf(null)} />
      <Dialog open={appearanceOpen} onOpenChange={setAppearanceOpen}>
        <DialogContent className="max-w-sm p-6">
          <DialogTitle className="pr-10 text-xl font-semibold">Apariencia</DialogTitle>
          <DialogDescription className="mb-5 mt-2 text-sm text-muted-foreground">
            Elige un tema o sigue el de tu dispositivo.
          </DialogDescription>
          <ThemeSelector value={theme.appearance} onChange={theme.setAppearance} />
        </DialogContent>
      </Dialog>
      <div role="status" className="sr-only">
        {research.isSending
          ? 'Consulta en curso.'
          : research.queries.length
            ? 'Consulta finalizada. La respuesta está disponible en el área de consultas.'
            : ''}
      </div>
    </div>
  )
}
