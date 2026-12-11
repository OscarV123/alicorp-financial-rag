import { CircleHelp, Library, MessageSquareText, ScanLine } from 'lucide-react'
import type { Appearance } from '../hooks/use-theme'
import { ThemeSelector } from './ThemeSelector'
import { Button } from './ui/button'
import './sidebar.css'

interface SidebarProps {
  appearance: Appearance
  onAppearance: (value: Appearance) => void
  onDocuments: () => void
  onHelp: () => void
}

export function Sidebar({ appearance, onAppearance, onDocuments, onHelp }: SidebarProps) {
  return (
    <aside className="app-sidebar glass">
      <a href="#main" className="brand" aria-label="Alicorp Financial RAG, ir a investigación">
        <span className="brand-symbol">
          <ScanLine className="size-5" aria-hidden="true" />
        </span>
        <span>
          <span className="brand-name">
            alicorp<span className="text-primary">.</span>
          </span>
          <span className="brand-caption">FINANCIAL RAG</span>
        </span>
      </a>
      <nav aria-label="Navegación principal" className="sidebar-nav">
        <a href="#main" aria-current="page" className="nav-item is-active">
          <MessageSquareText className="size-[18px]" aria-hidden="true" />
          Consulta financiera
        </a>
        <button onClick={onDocuments} className="nav-item">
          <Library className="size-[18px]" aria-hidden="true" />
          Biblioteca documental<span className="nav-count">8</span>
        </button>
      </nav>
      <div className="sidebar-footer">
        <Button variant="ghost" className="mb-5 w-full justify-start px-3" onClick={onHelp}>
          <CircleHelp />
          Acerca de la aplicación
        </Button>
        <ThemeSelector value={appearance} onChange={onAppearance} />
      </div>
    </aside>
  )
}
