import { useRef, useState, type AnimationEvent } from 'react'
import { ArrowUpRight, RotateCw } from 'lucide-react'
import { suggestions } from '../../lib/catalog'
import './welcome.css'

export function ResearchWelcome({ onQuestion }: { onQuestion: (value: string) => void }) {
  const [offset, setOffset] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle')
  const replacing = useRef(false)

  const replaceSuggestions = () => {
    if (replacing.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOffset((value) => (value + 2) % suggestions.length)
      return
    }
    replacing.current = true
    setPhase('exit')
  }
  const finishPhase = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (phase === 'exit') {
      setOffset((value) => (value + 2) % suggestions.length)
      setPhase('enter')
    } else if (phase === 'enter') {
      replacing.current = false
      setPhase('idle')
    }
  }
  return (
    <section className="conversation-welcome animate-enter" aria-labelledby="welcome-title">
      <svg className="research-glyph" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect x="12" y="10" width="49" height="58" rx="12" className="glyph-sheet" />
        <path
          d="M26 27h21M26 37h16M26 47h9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="42" y="39" width="27" height="27" rx="9" className="glyph-focus" />
        <path
          d="M51 48h3m6 0h1v3m0 6v1h-3m-6 0h-1v-3"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <h2 id="welcome-title">¿Qué quieres conocer sobre Alicorp?</h2>
      <p className="welcome-description">
        Consulta sus estados financieros, resultados y hechos de importancia.
      </p>
      <div className="suggestions-heading">
        <span>Preguntas sugeridas</span>
        <button
          onClick={replaceSuggestions}
          aria-busy={phase !== 'idle'}
          disabled={phase !== 'idle'}
        >
          <RotateCw className="size-3.5" aria-hidden="true" />
          Otras preguntas
        </button>
      </div>
      <div className="suggestions-grid" data-phase={phase} onAnimationEnd={finishPhase}>
        {[suggestions[offset], suggestions[(offset + 1) % suggestions.length]].map((item) => (
          <button
            key={item.label}
            className="suggestion-card"
            onClick={() => onQuestion(item.question)}
          >
            <span className="suggestion-topic">{item.topic}</span>
            <span className="suggestion-title">
              {item.label}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </span>
            <span className="suggestion-question">{item.question}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
