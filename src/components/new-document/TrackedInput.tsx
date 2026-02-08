// =============================================================================
//  TrackedInput.tsx — Input que muestra de qué documento viene el dato
//  Verde = extraído automáticamente | Ámbar = requiere input manual
// =============================================================================

import { DOCUMENT_TYPE_ICONS } from '../../types/apiTypes'
import type { DocumentType } from '../../types/apiTypes'
import type { TrackedField } from '../../utils/formMapper'

interface TrackedInputProps {
  label: string
  field: TrackedField
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel'
  placeholder?: string
  multiline?: boolean
  rows?: number
  disabled?: boolean
}

const SOURCE_LABELS: Record<string, string> = {
  ctl: 'CTL',
  cedula: 'Cédula',
  escritura: 'Escritura',
  sucesion: 'Sucesión',
  carta_credito: 'Carta Crédito',
  poder_bancario: 'Poder',
  predial: 'Predial',
  estado_cuenta: 'Estado Cta.',
  valorizacion: 'Valorización',
  manual: 'Manual',
}

export default function TrackedInput({
  label,
  field,
  onChange,
  type = 'text',
  placeholder,
  multiline = false,
  rows = 4,
  disabled = false,
}: TrackedInputProps) {
  const isExtracted = field.source !== 'manual'
  const hasValue = field.value.trim().length > 0
  const icon = isExtracted ? DOCUMENT_TYPE_ICONS[field.source as DocumentType] ?? '📄' : ''
  const sourceLabel = SOURCE_LABELS[field.source] ?? field.source

  const borderClass = isExtracted && hasValue
    ? 'border-emerald-200 bg-emerald-50/40'
    : !isExtracted && !hasValue
      ? 'border-amber-200 bg-amber-50/20'
      : 'border-slate-200'

  const inputClasses = `
    w-full px-4 py-2.5 rounded-xl border
    focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all
    ${borderClass}
    ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
  `

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-slate-600">
          {label}
        </label>
        {isExtracted && hasValue && (
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <span className="text-[10px]">{icon}</span>
            {sourceLabel}
          </span>
        )}
        {!isExtracted && !hasValue && (
          <span className="text-xs text-amber-500 font-medium">
            Requerido
          </span>
        )}
      </div>

      {multiline ? (
        <textarea
          value={field.value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder ?? 'Diligenciar manualmente'}
          disabled={disabled}
          className={`${inputClasses} resize-none`}
        />
      ) : (
        <input
          type={type}
          value={field.value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? (isExtracted ? '' : 'Diligenciar manualmente')}
          disabled={disabled}
          className={inputClasses}
        />
      )}

      {/* Show alternatives from other documents */}
      {field.alternatives && field.alternatives.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {field.alternatives.map((alt, i) => {
            const altIcon = DOCUMENT_TYPE_ICONS[alt.source as DocumentType] ?? '📄'
            const altLabel = SOURCE_LABELS[alt.source] ?? alt.source
            const isDifferent = alt.value.toUpperCase().trim() !== field.value.toUpperCase().trim()

            if (!isDifferent) return null

            return (
              <button
                key={i}
                onClick={() => onChange(alt.value)}
                className={`
                  inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs
                  transition-all cursor-pointer
                  ${isDifferent
                    ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                    : 'bg-slate-50 text-slate-400 border border-slate-200'}
                `}
                title={`Usar valor de ${altLabel}: "${alt.value}"`}
              >
                <span className="text-[10px]">{altIcon}</span>
                <span className="font-medium">{altLabel}:</span>
                <span className="truncate max-w-[150px]">{alt.value}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
