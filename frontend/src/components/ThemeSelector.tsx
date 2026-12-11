import { Monitor, Moon, Sun } from 'lucide-react'
import { useId } from 'react'
import type { Appearance } from '../hooks/use-theme'
import { cn } from '../lib/utils'

export function ThemeSelector({
  value,
  onChange,
}: {
  value: Appearance
  onChange: (value: Appearance) => void
}) {
  const groupName = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm text-muted-foreground">Apariencia</legend>
      <div className="flex rounded-xl border border-border bg-surface p-1">
        {(
          [
            { value: 'light', label: 'Claro', icon: Sun },
            { value: 'dark', label: 'Oscuro', icon: Moon },
            { value: 'system', label: 'Sistema', icon: Monitor },
          ] as const
        ).map((item) => (
          <label
            key={item.value}
            className={cn(
              'relative flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
              value === item.value
                ? 'bg-accent text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name={`appearance-${groupName}`}
              value={item.value}
              checked={value === item.value}
              onChange={() => onChange(item.value)}
              className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
            />
            <item.icon className="size-4" aria-hidden="true" />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
