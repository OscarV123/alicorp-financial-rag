import { NativeSelect } from '../../components/ui/native-select'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { documentTypes, validTypes } from '../../lib/catalog'
import type { QueryOptions } from '../../lib/types'
import { defaultOptions } from '../../hooks/use-research'
import { Button } from '../../components/ui/button'

export function Filters({
  value,
  onChange,
  disabled,
}: {
  value: QueryOptions
  onChange: (value: QueryOptions) => void
  disabled: boolean
}) {
  const types = validTypes[value.year] || documentTypes
  return (
    <fieldset disabled={disabled} className="mt-4 rounded-xl border border-border bg-surface p-4">
      <legend className="px-2 text-sm font-medium">Ajustes de investigación</legend>
      <div className="filters-grid grid gap-4">
        <label className="field-label">
          Año documental
          <NativeSelect
            value={value.year}
            onChange={(event) => {
              const year = event.target.value
              onChange({
                ...value,
                year,
                documentType:
                  value.documentType &&
                  validTypes[year] &&
                  !validTypes[year].includes(value.documentType)
                    ? ''
                    : value.documentType,
              })
            }}
            className="select-input"
          >
            <option value="">Todos los años</option>
            {['2024', '2023', '2022'].map((year) => (
              <option key={year}>{year}</option>
            ))}
          </NativeSelect>
        </label>
        <label className="field-label">
          Tipo de documento
          <NativeSelect
            value={value.documentType}
            onChange={(event) =>
              onChange({
                ...value,
                documentType: event.target.value as QueryOptions['documentType'],
              })
            }
            className="select-input"
          >
            <option value="">Todos los documentos</option>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </NativeSelect>
        </label>
      </div>
      <div className="filters-grid mt-5 grid gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Tipo de respuesta</legend>
          <div className="flex rounded-xl bg-muted p-1">
            {(
              [
                { mode: 'strict', label: 'Estricto' },
                { mode: 'explanatory', label: 'Explicativo' },
              ] as const
            ).map((item) => (
              <label key={item.mode} className="mode-option">
                <input
                  type="radio"
                  name="response-mode"
                  value={item.mode}
                  checked={value.mode === item.mode}
                  onChange={() => onChange({ ...value, mode: item.mode })}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {value.mode === 'strict'
              ? 'Respuesta directa, ceñida a la evidencia recuperada.'
              : 'Respuesta con mayor explicación del contexto documental.'}
          </p>
        </fieldset>
        <div>
          <label htmlFor="evidence-count" className="mb-2 block text-sm font-medium">
            Cantidad de evidencias
          </label>
          <div className="evidence-stepper">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={disabled || value.topK <= 1}
              aria-label="Reducir evidencias"
              onClick={() => onChange({ ...value, topK: value.topK - 1 })}
            >
              <Minus />
            </Button>
            <input
              id="evidence-count"
              type="number"
              min={1}
              max={10}
              value={value.topK}
              className="w-14 bg-transparent text-center font-mono text-base"
              onChange={(event) =>
                onChange({
                  ...value,
                  topK: Math.min(10, Math.max(1, Math.floor(Number(event.target.value) || 1))),
                })
              }
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={disabled || value.topK >= 10}
              aria-label="Aumentar evidencias"
              onClick={() => onChange({ ...value, topK: value.topK + 1 })}
            >
              <Plus />
            </Button>
          </div>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-2"
        onClick={() => onChange({ ...defaultOptions })}
      >
        <RotateCcw />
        Restablecer ajustes
      </Button>
    </fieldset>
  )
}
