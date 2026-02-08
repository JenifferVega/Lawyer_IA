// =============================================================================
//  StepFormularios.tsx — Paso 2: Formularios ricos por concepto notarial
//  Secciones: Partes | Inmueble | Tradición | Sucesión | Financiero | Hipoteca
// =============================================================================

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User,
  Users,
  Building,
  FileSearch,
  Scale,
  DollarSign,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import TrackedInput from '../TrackedInput'
import type { ExtractedFile } from '../../../hooks/useExtraction'
import type { FormularioCompleto, PersonaForm, InmuebleForm, TrackedField } from '../../../utils/formMapper'
import { mapExtractedToForm } from '../../../utils/formMapper'

// ---------------------------------------------------------------------------
//  Props
// ---------------------------------------------------------------------------

interface StepFormulariosProps {
  extractedFiles: ExtractedFile[]
  tipoEscritura: 'compraventa_simple' | 'compraventa_hipoteca'
  esPropiedadHorizontal: boolean
  formData: FormularioCompleto | null
  onFormDataChange: (data: FormularioCompleto) => void
}

// ---------------------------------------------------------------------------
//  Section wrapper
// ---------------------------------------------------------------------------

interface SectionProps {
  id: string
  title: string
  subtitle: string
  icon: React.ReactNode
  iconBg: string
  headerBg?: string
  badge?: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}

function Section({
  id,
  title,
  subtitle,
  icon,
  iconBg,
  headerBg = 'bg-slate-50',
  badge,
  defaultOpen = true,
  children,
}: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-5 border-b border-slate-100 ${headerBg} flex items-center justify-between`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
            {icon}
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-5 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
//  Main component
// ---------------------------------------------------------------------------

export default function StepFormularios({
  extractedFiles,
  tipoEscritura,
  esPropiedadHorizontal,
  formData: externalFormData,
  onFormDataChange,
}: StepFormulariosProps) {
  // Initialize form from extracted data
  const initialForm = useMemo(
    () => mapExtractedToForm(extractedFiles, tipoEscritura, esPropiedadHorizontal),
    [extractedFiles, tipoEscritura, esPropiedadHorizontal]
  )

  const form = externalFormData ?? initialForm

  // Sync initial form to parent on mount
  useEffect(() => {
    if (!externalFormData) {
      onFormDataChange(initialForm)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // -- Update helpers --

  function updateField(
    path: string[],
    value: string
  ) {
    const updated = structuredClone(form)
    let obj: Record<string, unknown> = updated as unknown as Record<string, unknown>
    for (let i = 0; i < path.length - 1; i++) {
      obj = obj[path[i]] as Record<string, unknown>
    }
    const field = obj[path[path.length - 1]] as TrackedField
    field.value = value
    if (field.source === 'manual' || !value) {
      // keep source
    }
    onFormDataChange(updated)
  }

  function updatePersona(
    tipo: 'vendedores' | 'compradores',
    index: number,
    campo: keyof PersonaForm,
    value: string
  ) {
    const updated = structuredClone(form)
    const persona = updated[tipo][index]
    if (persona && campo in persona) {
      const field = persona[campo as keyof PersonaForm]
      if (typeof field === 'object' && field !== null && 'value' in field) {
        (field as TrackedField).value = value
      }
    }
    onFormDataChange(updated)
  }

  function updateInmueble(
    index: number,
    campo: keyof InmuebleForm,
    value: string
  ) {
    const updated = structuredClone(form)
    const inmueble = updated.inmuebles[index]
    if (inmueble && campo in inmueble) {
      const field = inmueble[campo as keyof InmuebleForm]
      if (typeof field === 'object' && field !== null && 'value' in field) {
        (field as TrackedField).value = value
      }
    }
    onFormDataChange(updated)
  }

  // -- Render persona form --
  function renderPersona(
    persona: PersonaForm,
    tipo: 'vendedores' | 'compradores',
    index: number,
    colorLabel: string,
    colorClass: string
  ) {
    const update = (campo: keyof PersonaForm, value: string) =>
      updatePersona(tipo, index, campo, value)

    return (
      <div key={`${tipo}-${index}`} className="space-y-4">
        {(form[tipo].length > 1 || true) && (
          <div className="flex items-center justify-between">
            <span className={`text-sm font-semibold ${colorClass}`}>
              {persona.rol === 'vendedor' ? 'Vendedor' : 'Comprador'} #{index + 1}
            </span>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput label="Nombres" field={persona.nombres} onChange={(v) => update('nombres', v)} />
          <TrackedInput label="Apellidos" field={persona.apellidos} onChange={(v) => update('apellidos', v)} />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <TrackedInput label="Número de Cédula" field={persona.numeroCedula} onChange={(v) => update('numeroCedula', v)} />
          <TrackedInput label="Lugar Expedición" field={persona.lugarExpedicion} onChange={(v) => update('lugarExpedicion', v)} />
          <TrackedInput label="Fecha Expedición" field={persona.fechaExpedicion} onChange={(v) => update('fechaExpedicion', v)} />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <TrackedInput label="Fecha Nacimiento" field={persona.fechaNacimiento} onChange={(v) => update('fechaNacimiento', v)} />
          <TrackedInput label="Lugar Nacimiento" field={persona.lugarNacimiento} onChange={(v) => update('lugarNacimiento', v)} />
          <TrackedInput label="Sexo" field={persona.sexo} onChange={(v) => update('sexo', v)} />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Estado Civil</label>
            <select
              value={persona.estadoCivil.value}
              onChange={(e) => update('estadoCivil', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            >
              <option value="">Seleccionar...</option>
              <option value="soltero">Soltero(a)</option>
              <option value="casado">Casado(a)</option>
              <option value="divorciado">Divorciado(a)</option>
              <option value="viudo">Viudo(a)</option>
              <option value="union_libre">Unión Libre</option>
            </select>
          </div>
          <TrackedInput label="Teléfono" field={persona.telefono} onChange={(v) => update('telefono', v)} type="tel" />
          <TrackedInput label="Email" field={persona.email} onChange={(v) => update('email', v)} type="email" />
        </div>

        <TrackedInput label="Dirección de Residencia" field={persona.direccionResidencia} onChange={(v) => update('direccionResidencia', v)} />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-800">Datos Extraídos</h2>
        <p className="text-slate-500 mt-1">
          Verifica y edita la información. Los campos verdes fueron extraídos automáticamente.
        </p>
      </div>

      {/* ================================================================= */}
      {/*  Warnings banner                                                   */}
      {/* ================================================================= */}

      {form.warnings.length > 0 && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">
                {form.warnings.length} advertencia{form.warnings.length > 1 ? 's' : ''} de validación cruzada
              </p>
              <div className="mt-2 space-y-1">
                {form.warnings.map((w, i) => (
                  <p key={i} className="text-sm text-amber-700">{w}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/*  Section: Vendedores                                               */}
      {/* ================================================================= */}

      <Section
        id="vendedores"
        title="Parte Vendedora"
        subtitle={`${form.vendedores.length} vendedor${form.vendedores.length > 1 ? 'es' : ''} — datos de cédula + CTL`}
        icon={<User className="w-5 h-5 text-amber-600" />}
        iconBg="bg-amber-100"
        headerBg="bg-amber-50/50"
      >
        <div className="divide-y divide-slate-100 space-y-6">
          {form.vendedores.map((v, i) =>
            renderPersona(v, 'vendedores', i, 'Vendedor', 'text-amber-600')
          )}
        </div>
      </Section>

      {/* ================================================================= */}
      {/*  Section: Compradores                                              */}
      {/* ================================================================= */}

      <Section
        id="compradores"
        title={tipoEscritura === 'compraventa_hipoteca' ? 'Parte Compradora / Hipotecante' : 'Parte Compradora'}
        subtitle={`${form.compradores.length} comprador${form.compradores.length > 1 ? 'es' : ''} — datos de cédula + carta crédito`}
        icon={<Users className="w-5 h-5 text-emerald-600" />}
        iconBg="bg-emerald-100"
        headerBg="bg-emerald-50/50"
      >
        <div className="divide-y divide-slate-100 space-y-6">
          {form.compradores.map((c, i) =>
            renderPersona(c, 'compradores', i, 'Comprador', 'text-emerald-600')
          )}
        </div>
      </Section>

      {/* ================================================================= */}
      {/*  Section: Inmuebles                                                */}
      {/* ================================================================= */}

      {form.inmuebles.map((inmueble, idx) => (
        <Section
          key={`inmueble-${idx}`}
          id={`inmueble-${idx}`}
          title={`Inmueble: ${inmueble.tipo.value || 'Sin tipo'}`}
          subtitle={`Matrícula ${inmueble.matriculaInmobiliaria.value || 'pendiente'} — datos de CTL + escritura + predial`}
          icon={<Building className="w-5 h-5 text-primary" />}
          iconBg="bg-primary/10"
        >
          {/* Identification */}
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput
              label="Matrícula Inmobiliaria"
              field={inmueble.matriculaInmobiliaria}
              onChange={(v) => updateInmueble(idx, 'matriculaInmobiliaria', v)}
            />
            <TrackedInput
              label="CHIP"
              field={inmueble.chip}
              onChange={(v) => updateInmueble(idx, 'chip', v)}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput
              label="Cédula Catastral"
              field={inmueble.cedulaCatastral}
              onChange={(v) => updateInmueble(idx, 'cedulaCatastral', v)}
            />
            <TrackedInput
              label="Círculo Registral"
              field={inmueble.circuloRegistral}
              onChange={(v) => updateInmueble(idx, 'circuloRegistral', v)}
            />
          </div>

          <TrackedInput
            label="Dirección"
            field={inmueble.direccion}
            onChange={(v) => updateInmueble(idx, 'direccion', v)}
          />

          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput
              label="Área Privada (M²)"
              field={inmueble.areaPrivada}
              onChange={(v) => updateInmueble(idx, 'areaPrivada', v)}
            />
            <TrackedInput
              label="Área Construida (M²)"
              field={inmueble.areaConstruida}
              onChange={(v) => updateInmueble(idx, 'areaConstruida', v)}
            />
            <TrackedInput
              label="Coeficiente (%)"
              field={inmueble.coeficiente}
              onChange={(v) => updateInmueble(idx, 'coeficiente', v)}
            />
          </div>

          {inmueble.esPropiedadHorizontal && (
            <TrackedInput
              label="Nombre del Conjunto / Edificio"
              field={inmueble.nombreConjunto}
              onChange={(v) => updateInmueble(idx, 'nombreConjunto', v)}
            />
          )}

          <TrackedInput
            label="Linderos"
            field={inmueble.linderos}
            onChange={(v) => updateInmueble(idx, 'linderos', v)}
            multiline
            rows={5}
          />
        </Section>
      ))}

      {/* ================================================================= */}
      {/*  Section: Tradición                                                */}
      {/* ================================================================= */}

      <Section
        id="tradicion"
        title="Tradición del Inmueble"
        subtitle="Propietario actual, última escritura, gravámenes — datos del CTL"
        icon={<FileSearch className="w-5 h-5 text-blue-600" />}
        iconBg="bg-blue-100"
        headerBg="bg-blue-50/50"
        badge={
          form.tradicion.tieneGravamenes ? (
            <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
              <AlertTriangle className="w-3 h-3" /> Gravámenes activos
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
              <CheckCircle className="w-3 h-3" /> Sin gravámenes
            </span>
          )
        }
      >
        {/* Propietario actual */}
        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput
            label="Propietario Actual"
            field={form.tradicion.propietarioActual}
            onChange={(v) => updateField(['tradicion', 'propietarioActual'], v)}
          />
          <TrackedInput
            label="C.C. Propietario"
            field={form.tradicion.propietarioCedula}
            onChange={(v) => updateField(['tradicion', 'propietarioCedula'], v)}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput
            label="Tipo de Adquisición"
            field={form.tradicion.tipoAdquisicion}
            onChange={(v) => updateField(['tradicion', 'tipoAdquisicion'], v)}
          />
          <TrackedInput
            label="Desde Anotación"
            field={form.tradicion.desdeAnotacion}
            onChange={(v) => updateField(['tradicion', 'desdeAnotacion'], v)}
          />
        </div>

        {/* Última escritura */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Última Escritura Registrada</p>
          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput
              label="No. Escritura"
              field={form.tradicion.ultimaEscrituraNumero}
              onChange={(v) => updateField(['tradicion', 'ultimaEscrituraNumero'], v)}
            />
            <TrackedInput
              label="Fecha"
              field={form.tradicion.ultimaEscrituraFecha}
              onChange={(v) => updateField(['tradicion', 'ultimaEscrituraFecha'], v)}
            />
            <TrackedInput
              label="Notaría"
              field={form.tradicion.ultimaEscrituraNotaria}
              onChange={(v) => updateField(['tradicion', 'ultimaEscrituraNotaria'], v)}
            />
          </div>
        </div>

        {/* Gravámenes */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Gravámenes</p>
          <TrackedInput
            label="Detalle de Gravámenes"
            field={form.tradicion.gravamenesDetalle}
            onChange={(v) => updateField(['tradicion', 'gravamenesDetalle'], v)}
            multiline
            rows={2}
          />
        </div>

        {/* Cadena de tradición */}
        {form.tradicion.tradicionItems.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Cadena de Tradición</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Anot.</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Tipo</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">De</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">A</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {form.tradicion.tradicionItems.map((item, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="py-2 px-3 font-mono text-xs text-slate-600">{item.anotacion}</td>
                      <td className="py-2 px-3 text-slate-700">{item.tipo}</td>
                      <td className="py-2 px-3 text-slate-500 truncate max-w-[180px]">{item.de}</td>
                      <td className="py-2 px-3 text-slate-500 truncate max-w-[180px]">{item.a}</td>
                      <td className="py-2 px-3 text-slate-400 text-xs">{item.fecha}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Section>

      {/* ================================================================= */}
      {/*  Section: Sucesión (if applicable)                                 */}
      {/* ================================================================= */}

      {form.sucesion.haySucesion && (
        <Section
          id="sucesion"
          title="Sucesión"
          subtitle="Causante, herederos, cesión de derechos, adjudicación"
          icon={<Scale className="w-5 h-5 text-pink-600" />}
          iconBg="bg-pink-100"
          headerBg="bg-pink-50/50"
          defaultOpen={false}
        >
          {/* Escritura de sucesión */}
          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput
              label="No. Escritura"
              field={form.sucesion.escrituraNumero}
              onChange={(v) => updateField(['sucesion', 'escrituraNumero'], v)}
            />
            <TrackedInput
              label="Fecha"
              field={form.sucesion.escrituraFecha}
              onChange={(v) => updateField(['sucesion', 'escrituraFecha'], v)}
            />
            <TrackedInput
              label="Notaría"
              field={form.sucesion.escrituraNotaria}
              onChange={(v) => updateField(['sucesion', 'escrituraNotaria'], v)}
            />
          </div>

          {/* Causante */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Causante</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput
                label="Nombre"
                field={form.sucesion.causanteNombre}
                onChange={(v) => updateField(['sucesion', 'causanteNombre'], v)}
              />
              <TrackedInput
                label="Cédula"
                field={form.sucesion.causanteCedula}
                onChange={(v) => updateField(['sucesion', 'causanteCedula'], v)}
              />
              <TrackedInput
                label="Fecha Fallecimiento"
                field={form.sucesion.causanteFechaFallecimiento}
                onChange={(v) => updateField(['sucesion', 'causanteFechaFallecimiento'], v)}
              />
            </div>
          </div>

          {/* Cónyuge */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Cónyuge Supérstite</p>
            <div className="grid md:grid-cols-2 gap-4">
              <TrackedInput
                label="Nombre"
                field={form.sucesion.conyugeNombre}
                onChange={(v) => updateField(['sucesion', 'conyugeNombre'], v)}
              />
              <TrackedInput
                label="Cédula"
                field={form.sucesion.conyugeCedula}
                onChange={(v) => updateField(['sucesion', 'conyugeCedula'], v)}
              />
            </div>
          </div>

          {/* Herederos */}
          {form.sucesion.herederos.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">
                Herederos Originales ({form.sucesion.herederos.length})
              </p>
              <div className="space-y-2">
                {form.sucesion.herederos.map((h, i) => (
                  <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-700 flex-1">{h.nombre}</span>
                    {h.parentesco && (
                      <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded">
                        {h.parentesco}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cesión de derechos */}
          {form.sucesion.huboCesion && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Cesión de Derechos</p>
              <div className="grid md:grid-cols-2 gap-4">
                <TrackedInput
                  label="Cesionario Final"
                  field={form.sucesion.cesionarioFinal}
                  onChange={(v) => updateField(['sucesion', 'cesionarioFinal'], v)}
                />
                <TrackedInput
                  label="Escritura de Cesión"
                  field={form.sucesion.escrituraCesion}
                  onChange={(v) => updateField(['sucesion', 'escrituraCesion'], v)}
                />
              </div>
            </div>
          )}

          {/* Adjudicación */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Adjudicación Final</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput
                label="Adjudicatario"
                field={form.sucesion.adjudicatarioNombre}
                onChange={(v) => updateField(['sucesion', 'adjudicatarioNombre'], v)}
              />
              <TrackedInput
                label="Cédula"
                field={form.sucesion.adjudicatarioCedula}
                onChange={(v) => updateField(['sucesion', 'adjudicatarioCedula'], v)}
              />
              <TrackedInput
                label="Porcentaje"
                field={form.sucesion.adjudicatarioPorcentaje}
                onChange={(v) => updateField(['sucesion', 'adjudicatarioPorcentaje'], v)}
              />
            </div>
          </div>

          {/* Inmuebles adjudicados */}
          {form.sucesion.inmueblesAdjudicados.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">
                Inmuebles Adjudicados ({form.sucesion.inmueblesAdjudicados.length})
              </p>
              <div className="space-y-2">
                {form.sucesion.inmueblesAdjudicados.map((inm, i) => (
                  <div key={i} className="bg-slate-50 rounded-lg px-4 py-3">
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-medium text-slate-700">{inm.tipo || 'Inmueble'}</span>
                        <span className="text-slate-400 ml-2">Mat. {inm.matricula}</span>
                      </div>
                      {inm.avaluo && (
                        <span className="text-emerald-600 font-medium">${inm.avaluo}</span>
                      )}
                    </div>
                    {inm.direccion && (
                      <p className="text-xs text-slate-400 mt-1">{inm.direccion}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Section>
      )}

      {/* ================================================================= */}
      {/*  Section: Financiero                                               */}
      {/* ================================================================= */}

      <Section
        id="financiero"
        title="Datos Financieros"
        subtitle="Precio, predial, estado de cuenta, valorización"
        icon={<DollarSign className="w-5 h-5 text-green-600" />}
        iconBg="bg-green-100"
        headerBg="bg-green-50/50"
        badge={
          form.financiero.predialAlDia === true ? (
            <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
              <CheckCircle className="w-3 h-3" /> Predial al día
            </span>
          ) : form.financiero.predialAlDia === false ? (
            <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
              <AlertTriangle className="w-3 h-3" /> Predial con deuda
            </span>
          ) : null
        }
      >
        {/* Precio */}
        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput
            label="Precio de Venta"
            field={form.financiero.precioTotal}
            onChange={(v) => updateField(['financiero', 'precioTotal'], v)}
          />
          <TrackedInput
            label="Precio en Letras"
            field={form.financiero.precioLetras}
            onChange={(v) => updateField(['financiero', 'precioLetras'], v)}
          />
        </div>

        {/* Predial */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Impuesto Predial</p>
          <div className="grid md:grid-cols-4 gap-4">
            <TrackedInput
              label="Autoavalúo"
              field={form.financiero.predialAutoavaluo}
              onChange={(v) => updateField(['financiero', 'predialAutoavaluo'], v)}
            />
            <TrackedInput
              label="Valor Pagado"
              field={form.financiero.predialValorPagado}
              onChange={(v) => updateField(['financiero', 'predialValorPagado'], v)}
            />
            <TrackedInput
              label="Vigencia"
              field={form.financiero.predialVigencia}
              onChange={(v) => updateField(['financiero', 'predialVigencia'], v)}
            />
            <TrackedInput
              label="Fecha de Pago"
              field={form.financiero.predialFechaPago}
              onChange={(v) => updateField(['financiero', 'predialFechaPago'], v)}
            />
          </div>
        </div>

        {/* Valorización */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Valorización</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              {form.financiero.valorizacionTieneDeuda === false ? (
                <>
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span className="text-sm text-emerald-700 font-medium">Sin deudas por valorización</span>
                </>
              ) : form.financiero.valorizacionTieneDeuda === true ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="text-sm text-red-700 font-medium">Presenta deudas por valorización</span>
                </>
              ) : (
                <span className="text-sm text-slate-400">Sin información de valorización</span>
              )}
            </div>
            <TrackedInput
              label="Vencimiento Certificado"
              field={form.financiero.valorizacionVencimiento}
              onChange={(v) => updateField(['financiero', 'valorizacionVencimiento'], v)}
            />
          </div>
        </div>
      </Section>

      {/* ================================================================= */}
      {/*  Section: Hipoteca (if applicable)                                 */}
      {/* ================================================================= */}

      {form.hipoteca.tieneHipoteca && (
        <Section
          id="hipoteca"
          title="Crédito Hipotecario"
          subtitle="Banco, crédito aprobado, poder bancario"
          icon={<CreditCard className="w-5 h-5 text-purple-600" />}
          iconBg="bg-purple-100"
          headerBg="bg-purple-50/50"
          badge={
            form.hipoteca.poderVigente === true ? (
              <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                <CheckCircle className="w-3 h-3" /> Poder vigente
              </span>
            ) : form.hipoteca.poderVigente === false ? (
              <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
                <AlertTriangle className="w-3 h-3" /> Poder no vigente
              </span>
            ) : null
          }
        >
          {/* Banco */}
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput
              label="Entidad Bancaria"
              field={form.hipoteca.bancoNombre}
              onChange={(v) => updateField(['hipoteca', 'bancoNombre'], v)}
            />
            <TrackedInput
              label="NIT del Banco"
              field={form.hipoteca.bancoNit}
              onChange={(v) => updateField(['hipoteca', 'bancoNit'], v)}
            />
          </div>

          {/* Crédito */}
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput
              label="Monto Aprobado"
              field={form.hipoteca.montoAprobado}
              onChange={(v) => updateField(['hipoteca', 'montoAprobado'], v)}
            />
            <TrackedInput
              label="Monto en Letras"
              field={form.hipoteca.montoLetras}
              onChange={(v) => updateField(['hipoteca', 'montoLetras'], v)}
            />
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <TrackedInput
              label="Plazo (meses)"
              field={form.hipoteca.plazoMeses}
              onChange={(v) => updateField(['hipoteca', 'plazoMeses'], v)}
            />
            <TrackedInput
              label="No. Cuotas"
              field={form.hipoteca.numeroCuotas}
              onChange={(v) => updateField(['hipoteca', 'numeroCuotas'], v)}
            />
            <TrackedInput
              label="Sistema de Pago"
              field={form.hipoteca.sistemaPago}
              onChange={(v) => updateField(['hipoteca', 'sistemaPago'], v)}
            />
            <TrackedInput
              label="Tasa de Interés"
              field={form.hipoteca.tasaInteres}
              onChange={(v) => updateField(['hipoteca', 'tasaInteres'], v)}
            />
          </div>

          {/* Poder bancario */}
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Poder Bancario</p>
            <div className="grid md:grid-cols-2 gap-4">
              <TrackedInput
                label="Poderdante"
                field={form.hipoteca.poderdanteNombre}
                onChange={(v) => updateField(['hipoteca', 'poderdanteNombre'], v)}
              />
              <TrackedInput
                label="C.C. Poderdante"
                field={form.hipoteca.poderdanteCedula}
                onChange={(v) => updateField(['hipoteca', 'poderdanteCedula'], v)}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <TrackedInput
                label="Apoderado"
                field={form.hipoteca.apoderadoNombre}
                onChange={(v) => updateField(['hipoteca', 'apoderadoNombre'], v)}
              />
              <TrackedInput
                label="C.C. Apoderado"
                field={form.hipoteca.apoderadoCedula}
                onChange={(v) => updateField(['hipoteca', 'apoderadoCedula'], v)}
              />
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <TrackedInput
                label="EP Poder No."
                field={form.hipoteca.escrituraPoderNumero}
                onChange={(v) => updateField(['hipoteca', 'escrituraPoderNumero'], v)}
              />
              <TrackedInput
                label="Fecha Poder"
                field={form.hipoteca.escrituraPoderFecha}
                onChange={(v) => updateField(['hipoteca', 'escrituraPoderFecha'], v)}
              />
              <TrackedInput
                label="Notaría Poder"
                field={form.hipoteca.escrituraPoderNotaria}
                onChange={(v) => updateField(['hipoteca', 'escrituraPoderNotaria'], v)}
              />
            </div>
          </div>
        </Section>
      )}

      {/* ================================================================= */}
      {/*  Legend                                                             */}
      {/* ================================================================= */}

      <div className="bg-slate-50 rounded-xl p-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-100 border border-emerald-200" />
          <span className="text-slate-600">Extraído automáticamente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-50 border border-amber-200" />
          <span className="text-slate-600">Requiere input manual</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white border border-slate-200" />
          <span className="text-slate-600">Editable</span>
        </div>
      </div>
    </motion.div>
  )
}
