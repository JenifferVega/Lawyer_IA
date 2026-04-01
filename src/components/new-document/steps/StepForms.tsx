// =============================================================================
//  StepForms.tsx — Paso 2: Formularios por concepto notarial
//  All fields for "Formato Venta-Hipoteca" template
//  🟢 = auto-filled   🟡 = enriched (review)   🔴 = manual required
// =============================================================================

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Users, Building, FileSearch, Scale, DollarSign, CreditCard,
  AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Gavel,
  Phone, Mail, Pencil,
} from 'lucide-react'
import TrackedInput from '../TrackedInput'
import type { ExtractedFile } from '../../../hooks/useExtraction'
import type { FormularioCompleto, PersonaForm, InmuebleForm, TrackedField } from '../../../utils/formMapper'
import { mapExtractedToForm } from '../../../utils/formMapper'

// ---------------------------------------------------------------------------
//  Props
// ---------------------------------------------------------------------------

interface StepFormsProps {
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

function Section({ id, title, subtitle, icon, iconBg, headerBg = 'bg-slate-50', badge, defaultOpen = true, children }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)} className={`w-full p-5 border-b border-slate-100 ${headerBg} flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>{icon}</div>
          <div className="text-left">
            <h3 className="font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="p-5 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Small label for manual-required fields */
function ManualBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 ml-2">
      <Pencil className="w-2.5 h-2.5" /> Manual
    </span>
  )
}

// ---------------------------------------------------------------------------
//  Main component
// ---------------------------------------------------------------------------

export default function StepForms({ extractedFiles, tipoEscritura, esPropiedadHorizontal, formData: externalFormData, onFormDataChange }: StepFormsProps) {
  const initialForm = useMemo(
    () => mapExtractedToForm(extractedFiles, tipoEscritura, esPropiedadHorizontal),
    [extractedFiles, tipoEscritura, esPropiedadHorizontal]
  )
  const form = externalFormData ?? initialForm

  useEffect(() => {
    if (!externalFormData) onFormDataChange(initialForm)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // -- Update helpers --
  function updateField(path: string[], value: string) {
    const updated = structuredClone(form)
    let obj: Record<string, unknown> = updated as unknown as Record<string, unknown>
    for (let i = 0; i < path.length - 1; i++) obj = obj[path[i]] as Record<string, unknown>
    const field = obj[path[path.length - 1]] as TrackedField
    field.value = value
    onFormDataChange(updated)
  }

  function updatePersona(tipo: 'vendedores' | 'compradores', index: number, campo: keyof PersonaForm, value: string) {
    const updated = structuredClone(form)
    const persona = updated[tipo][index]
    if (persona && campo in persona) {
      const field = persona[campo as keyof PersonaForm]
      if (typeof field === 'object' && field !== null && 'value' in field) (field as TrackedField).value = value
    }
    onFormDataChange(updated)
  }

  function updatePersonaBool(tipo: 'vendedores' | 'compradores', index: number, campo: 'pep' | 'aceptaNotificaciones', value: boolean) {
    const updated = structuredClone(form)
    const persona = updated[tipo][index]
    if (persona) (persona as Record<string, unknown>)[campo] = value
    onFormDataChange(updated)
  }

  function updateInmueble(index: number, campo: keyof InmuebleForm, value: string) {
    const updated = structuredClone(form)
    const inmueble = updated.inmuebles[index]
    if (inmueble && campo in inmueble) {
      const field = inmueble[campo as keyof InmuebleForm]
      if (typeof field === 'object' && field !== null && 'value' in field) (field as TrackedField).value = value
    }
    onFormDataChange(updated)
  }

  // -- Render persona --
  function renderPersona(persona: PersonaForm, tipo: 'vendedores' | 'compradores', index: number, colorClass: string) {
    const u = (campo: keyof PersonaForm, v: string) => updatePersona(tipo, index, campo, v)

    return (
      <div key={`${tipo}-${index}`} className="space-y-4">
        <span className={`text-sm font-semibold ${colorClass}`}>
          {persona.rol === 'vendedor' ? 'Vendedor' : 'Comprador'} #{index + 1}
        </span>

        {/* 🟢 AUTO — from cédula */}
        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput label="Nombres" field={persona.nombres} onChange={(v) => u('nombres', v)} />
          <TrackedInput label="Apellidos" field={persona.apellidos} onChange={(v) => u('apellidos', v)} />
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <TrackedInput label="Número de Cédula" field={persona.numeroCedula} onChange={(v) => u('numeroCedula', v)} />
          <TrackedInput label="Lugar Expedición" field={persona.lugarExpedicion} onChange={(v) => u('lugarExpedicion', v)} />
          <TrackedInput label="Fecha Expedición" field={persona.fechaExpedicion} onChange={(v) => u('fechaExpedicion', v)} />
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <TrackedInput label="Fecha Nacimiento" field={persona.fechaNacimiento} onChange={(v) => u('fechaNacimiento', v)} />
          <TrackedInput label="Lugar Nacimiento" field={persona.lugarNacimiento} onChange={(v) => u('lugarNacimiento', v)} />
          <TrackedInput label="Sexo" field={persona.sexo} onChange={(v) => u('sexo', v)} />
        </div>

        {/* 🟡 ENRICHED — estado civil */}
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Estado Civil</label>
            <select value={persona.estadoCivil.value} onChange={(e) => u('estadoCivil', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all">
              <option value="">Seleccionar...</option>
              <option value="soltero">Soltero(a)</option>
              <option value="casado">Casado(a)</option>
              <option value="divorciado">Divorciado(a)</option>
              <option value="viudo">Viudo(a)</option>
              <option value="union_libre">Unión Libre</option>
            </select>
          </div>
          <TrackedInput label="Estado Civil (texto legal para escritura)" field={persona.estadoCivilTextoLegal} onChange={(v) => u('estadoCivilTextoLegal', v)} />
          <TrackedInput label="RH" field={persona.rh} onChange={(v) => u('rh', v)} />
        </div>

        {/* 🔴 MANUAL — template pages 2, 6, 31-32 */}
        <div className="pt-3 border-t border-amber-100">
          <p className="text-xs text-amber-600 font-medium mb-3 flex items-center gap-1">
            <Pencil className="w-3 h-3" /> Campos manuales (no están en los documentos)
          </p>
          <TrackedInput label="Domicilio" field={persona.domicilio} onChange={(v) => u('domicilio', v)} />
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <TrackedInput label="Teléfono" field={persona.telefono} onChange={(v) => u('telefono', v)} type="tel" />
            <TrackedInput label="Email" field={persona.email} onChange={(v) => u('email', v)} type="email" />
            <TrackedInput label="Actividad Económica" field={persona.actividadEconomica} onChange={(v) => u('actividadEconomica', v)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">
                Persona Expuesta Políticamente (PEP) <ManualBadge />
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name={`pep-${tipo}-${index}`} checked={persona.pep === false}
                    onChange={() => updatePersonaBool(tipo, index, 'pep', false)} className="accent-primary" />
                  <span className="text-sm text-slate-600">No</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name={`pep-${tipo}-${index}`} checked={persona.pep === true}
                    onChange={() => updatePersonaBool(tipo, index, 'pep', true)} className="accent-primary" />
                  <span className="text-sm text-slate-600">Sí</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">
                Acepta Notificaciones Electrónicas <ManualBadge />
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name={`notif-${tipo}-${index}`} checked={persona.aceptaNotificaciones === false}
                    onChange={() => updatePersonaBool(tipo, index, 'aceptaNotificaciones', false)} className="accent-primary" />
                  <span className="text-sm text-slate-600">No</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name={`notif-${tipo}-${index}`} checked={persona.aceptaNotificaciones === true}
                    onChange={() => updatePersonaBool(tipo, index, 'aceptaNotificaciones', true)} className="accent-primary" />
                  <span className="text-sm text-slate-600">Sí</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Datos Extraídos</h2>
        <p className="text-slate-500 mt-1">Verifica y edita la información. Los campos verdes fueron extraídos automáticamente.</p>
      </div>

      {/* ── Warnings ───────────────────────────────────────────── */}
      {form.warnings.length > 0 && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">{form.warnings.length} advertencia{form.warnings.length > 1 ? 's' : ''}</p>
              <div className="mt-2 space-y-1">
                {form.warnings.map((w, i) => <p key={i} className="text-sm text-amber-700">{w}</p>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Vendedores ─────────────────────────────────────────── */}
      <Section id="vendedores" title="Parte Vendedora" subtitle={`${form.vendedores.length} vendedor${form.vendedores.length > 1 ? 'es' : ''}`}
        icon={<User className="w-5 h-5 text-amber-600" />} iconBg="bg-amber-100" headerBg="bg-amber-50/50">
        <div className="divide-y divide-slate-100 space-y-6">
          {form.vendedores.map((v, i) => renderPersona(v, 'vendedores', i, 'text-amber-600'))}
        </div>
      </Section>

      {/* ── Compradores ────────────────────────────────────────── */}
      <Section id="compradores" title={tipoEscritura === 'compraventa_hipoteca' ? 'Parte Compradora / Hipotecante' : 'Parte Compradora'}
        subtitle={`${form.compradores.length} comprador${form.compradores.length > 1 ? 'es' : ''}`}
        icon={<Users className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-100" headerBg="bg-emerald-50/50">
        <div className="divide-y divide-slate-100 space-y-6">
          {form.compradores.map((c, i) => renderPersona(c, 'compradores', i, 'text-emerald-600'))}
        </div>
      </Section>

      {/* ── Inmuebles ──────────────────────────────────────────── */}
      {form.inmuebles.map((inmueble, idx) => (
        <Section key={`inm-${idx}`} id={`inmueble-${idx}`}
          title={`Inmueble: ${inmueble.tipo.value || 'Sin tipo'}`}
          subtitle={`Mat. ${inmueble.matriculaInmobiliaria.value || 'pendiente'}`}
          icon={<Building className="w-5 h-5 text-primary" />} iconBg="bg-primary/10">

          {/* 🟢 Identification */}
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput label="Matrícula Inmobiliaria" field={inmueble.matriculaInmobiliaria} onChange={(v) => updateInmueble(idx, 'matriculaInmobiliaria', v)} />
            <TrackedInput label="CHIP" field={inmueble.chip} onChange={(v) => updateInmueble(idx, 'chip', v)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput label="Cédula Catastral" field={inmueble.cedulaCatastral} onChange={(v) => updateInmueble(idx, 'cedulaCatastral', v)} />
            <TrackedInput label="Círculo Registral" field={inmueble.circuloRegistral} onChange={(v) => updateInmueble(idx, 'circuloRegistral', v)} />
          </div>

          {/* 🟢 Location */}
          <TrackedInput label="Dirección" field={inmueble.direccion} onChange={(v) => updateInmueble(idx, 'direccion', v)} />
          <TrackedInput label="Dirección Catastral" field={inmueble.direccionCatastral} onChange={(v) => updateInmueble(idx, 'direccionCatastral', v)} />

          {/* 🟢 Physical */}
          <div className="grid md:grid-cols-4 gap-4">
            <TrackedInput label="Área Privada (M²)" field={inmueble.areaPrivada} onChange={(v) => updateInmueble(idx, 'areaPrivada', v)} />
            <TrackedInput label="Área Total (M²)" field={inmueble.areaTotal} onChange={(v) => updateInmueble(idx, 'areaTotal', v)} />
            <TrackedInput label="Área Construida (M²)" field={inmueble.areaConstruida} onChange={(v) => updateInmueble(idx, 'areaConstruida', v)} />
            <TrackedInput label="Coeficiente (%)" field={inmueble.coeficiente} onChange={(v) => updateInmueble(idx, 'coeficiente', v)} />
          </div>

          {inmueble.esPropiedadHorizontal && (
            <TrackedInput label="Nombre del Conjunto / Edificio" field={inmueble.nombreConjunto} onChange={(v) => updateInmueble(idx, 'nombreConjunto', v)} />
          )}

          {/* 🟢 Linderos especiales */}
          <TrackedInput label="Linderos Especiales" field={inmueble.linderos} onChange={(v) => updateInmueble(idx, 'linderos', v)} multiline rows={5} />

          {/* 🔴 Linderos generales (manual) */}
          <div>
            <div className="flex items-center mb-1.5">
              <label className="text-sm font-medium text-slate-600">Linderos Generales</label>
              <ManualBadge />
            </div>
            <TrackedInput label="" field={inmueble.linderosGenerales} onChange={(v) => updateInmueble(idx, 'linderosGenerales', v)} multiline rows={3} />
          </div>

          {/* 🟡 PH Constitution */}
          {inmueble.esPropiedadHorizontal && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Régimen de Propiedad Horizontal (EP constitutiva)</p>
              <div className="grid md:grid-cols-3 gap-4">
                <TrackedInput label="No. Escritura PH" field={inmueble.escrituraPHNumero} onChange={(v) => updateInmueble(idx, 'escrituraPHNumero', v)} />
                <TrackedInput label="Fecha" field={inmueble.escrituraPHFecha} onChange={(v) => updateInmueble(idx, 'escrituraPHFecha', v)} />
                <TrackedInput label="Notaría" field={inmueble.escrituraPHNotaria} onChange={(v) => updateInmueble(idx, 'escrituraPHNotaria', v)} />
              </div>
            </div>
          )}
        </Section>
      ))}

      {/* ── Tradición ──────────────────────────────────────────── */}
      <Section id="tradicion" title="Tradición del Inmueble" subtitle="Propietario, última escritura, gravámenes — CTL"
        icon={<FileSearch className="w-5 h-5 text-blue-600" />} iconBg="bg-blue-100" headerBg="bg-blue-50/50"
        badge={form.tradicion.tieneGravamenes
          ? <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200"><AlertTriangle className="w-3 h-3" /> Gravámenes</span>
          : <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200"><CheckCircle className="w-3 h-3" /> Libre</span>}>

        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput label="Propietario Actual" field={form.tradicion.propietarioActual} onChange={(v) => updateField(['tradicion', 'propietarioActual'], v)} />
          <TrackedInput label="C.C. Propietario" field={form.tradicion.propietarioCedula} onChange={(v) => updateField(['tradicion', 'propietarioCedula'], v)} />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput label="Tipo de Adquisición" field={form.tradicion.tipoAdquisicion} onChange={(v) => updateField(['tradicion', 'tipoAdquisicion'], v)} />
          <TrackedInput label="Desde Anotación" field={form.tradicion.desdeAnotacion} onChange={(v) => updateField(['tradicion', 'desdeAnotacion'], v)} />
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Última Escritura Registrada</p>
          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput label="No." field={form.tradicion.ultimaEscrituraNumero} onChange={(v) => updateField(['tradicion', 'ultimaEscrituraNumero'], v)} />
            <TrackedInput label="Fecha" field={form.tradicion.ultimaEscrituraFecha} onChange={(v) => updateField(['tradicion', 'ultimaEscrituraFecha'], v)} />
            <TrackedInput label="Notaría" field={form.tradicion.ultimaEscrituraNotaria} onChange={(v) => updateField(['tradicion', 'ultimaEscrituraNotaria'], v)} />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <TrackedInput label="Detalle de Gravámenes" field={form.tradicion.gravamenesDetalle} onChange={(v) => updateField(['tradicion', 'gravamenesDetalle'], v)} multiline rows={2} />
        </div>

        {/* Escrituras clave */}
        {form.tradicion.escriturasClave.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Escrituras Clave</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Concepto</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">No.</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Fecha</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Notaría</th>
                </tr></thead>
                <tbody>{form.tradicion.escriturasClave.map((e, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 px-3 text-slate-700">{e.concepto}</td>
                    <td className="py-2 px-3 font-mono text-xs text-slate-600">{e.numero}</td>
                    <td className="py-2 px-3 text-xs text-slate-400">{e.fecha}</td>
                    <td className="py-2 px-3 text-xs text-slate-500 truncate max-w-[200px]">{e.notaria}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cadena de tradición */}
        {form.tradicion.tradicionItems.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Cadena de Tradición</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Anot.</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Tipo</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">De</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">A</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-slate-400">Fecha</th>
                </tr></thead>
                <tbody>{form.tradicion.tradicionItems.map((t, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 px-3 font-mono text-xs text-slate-600">{t.anotacion}</td>
                    <td className="py-2 px-3 text-slate-700">{t.tipo}</td>
                    <td className="py-2 px-3 text-slate-500 truncate max-w-[180px]">{t.de}</td>
                    <td className="py-2 px-3 text-slate-500 truncate max-w-[180px]">{t.a}</td>
                    <td className="py-2 px-3 text-xs text-slate-400">{t.fecha}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}
      </Section>

      {/* ── Datos Jurídicos ────────────────────────────────────── */}
      <Section id="datos-juridicos" title="Datos Jurídicos" subtitle="Afectación vivienda familiar, escritura anterior — escritura"
        icon={<Gavel className="w-5 h-5 text-indigo-600" />} iconBg="bg-indigo-100" headerBg="bg-indigo-50/50" defaultOpen={false}>
        <TrackedInput label="Afectación a Vivienda Familiar (SI/NO)" field={form.datosJuridicos.afectacionViviendaFamiliar} onChange={(v) => updateField(['datosJuridicos', 'afectacionViviendaFamiliar'], v)} />
        {form.datosJuridicos.foliosRegistrados.length > 0 && (
          <div>
            <p className="text-sm font-medium text-slate-500 mb-2">Folios Registrados</p>
            <div className="flex flex-wrap gap-2">
              {form.datosJuridicos.foliosRegistrados.map((f, i) => (
                <span key={i} className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200 font-mono">{f}</span>
              ))}
            </div>
          </div>
        )}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Escritura de Adquisición Anterior</p>
          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput label="No." field={form.datosJuridicos.escrituraAdquisicionAnteriorNumero} onChange={(v) => updateField(['datosJuridicos', 'escrituraAdquisicionAnteriorNumero'], v)} />
            <TrackedInput label="Fecha" field={form.datosJuridicos.escrituraAdquisicionAnteriorFecha} onChange={(v) => updateField(['datosJuridicos', 'escrituraAdquisicionAnteriorFecha'], v)} />
            <TrackedInput label="Notaría" field={form.datosJuridicos.escrituraAdquisicionAnteriorNotaria} onChange={(v) => updateField(['datosJuridicos', 'escrituraAdquisicionAnteriorNotaria'], v)} />
          </div>
        </div>
      </Section>

      {/* ── Sucesión ───────────────────────────────────────────── */}
      {form.sucesion.haySucesion && (
        <Section id="sucesion" title="Sucesión" subtitle="Causante, herederos, cesión, adjudicación"
          icon={<Scale className="w-5 h-5 text-pink-600" />} iconBg="bg-pink-100" headerBg="bg-pink-50/50" defaultOpen={false}>

          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput label="No. Escritura" field={form.sucesion.escrituraNumero} onChange={(v) => updateField(['sucesion', 'escrituraNumero'], v)} />
            <TrackedInput label="Fecha" field={form.sucesion.escrituraFecha} onChange={(v) => updateField(['sucesion', 'escrituraFecha'], v)} />
            <TrackedInput label="Notaría" field={form.sucesion.escrituraNotaria} onChange={(v) => updateField(['sucesion', 'escrituraNotaria'], v)} />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Causante</p>
            <div className="grid md:grid-cols-2 gap-4">
              <TrackedInput label="Nombre" field={form.sucesion.causanteNombre} onChange={(v) => updateField(['sucesion', 'causanteNombre'], v)} />
              <TrackedInput label="Cédula" field={form.sucesion.causanteCedula} onChange={(v) => updateField(['sucesion', 'causanteCedula'], v)} />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <TrackedInput label="Fecha Fallecimiento" field={form.sucesion.causanteFechaFallecimiento} onChange={(v) => updateField(['sucesion', 'causanteFechaFallecimiento'], v)} />
              <TrackedInput label="Lugar Fallecimiento" field={form.sucesion.causanteLugarFallecimiento} onChange={(v) => updateField(['sucesion', 'causanteLugarFallecimiento'], v)} />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Cónyuge Supérstite</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput label="Nombre" field={form.sucesion.conyugeNombre} onChange={(v) => updateField(['sucesion', 'conyugeNombre'], v)} />
              <TrackedInput label="Cédula" field={form.sucesion.conyugeCedula} onChange={(v) => updateField(['sucesion', 'conyugeCedula'], v)} />
              <TrackedInput label="Fecha Matrimonio" field={form.sucesion.conyugeFechaMatrimonio} onChange={(v) => updateField(['sucesion', 'conyugeFechaMatrimonio'], v)} />
            </div>
          </div>

          {form.sucesion.herederos.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Herederos ({form.sucesion.herederos.length})</p>
              <div className="space-y-2">{form.sucesion.herederos.map((h, i) => (
                <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-700 flex-1">{h.nombre}</span>
                  {h.cedula && <span className="text-xs text-slate-400 font-mono">{h.cedula}</span>}
                  {h.parentesco && <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded">{h.parentesco}</span>}
                </div>
              ))}</div>
            </div>
          )}

          {form.sucesion.huboCesion && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Cesión de Derechos</p>
              <div className="grid md:grid-cols-2 gap-4">
                <TrackedInput label="Cesionario Final" field={form.sucesion.cesionarioFinal} onChange={(v) => updateField(['sucesion', 'cesionarioFinal'], v)} />
                <TrackedInput label="Tipo Cesión" field={form.sucesion.tipoCesion} onChange={(v) => updateField(['sucesion', 'tipoCesion'], v)} />
              </div>
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <TrackedInput label="Cedentes" field={form.sucesion.cesionCedentes} onChange={(v) => updateField(['sucesion', 'cesionCedentes'], v)} />
                <TrackedInput label="Escritura Cesión" field={form.sucesion.escrituraCesion} onChange={(v) => updateField(['sucesion', 'escrituraCesion'], v)} />
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Adjudicación Final</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput label="Adjudicatario" field={form.sucesion.adjudicatarioNombre} onChange={(v) => updateField(['sucesion', 'adjudicatarioNombre'], v)} />
              <TrackedInput label="Cédula" field={form.sucesion.adjudicatarioCedula} onChange={(v) => updateField(['sucesion', 'adjudicatarioCedula'], v)} />
              <TrackedInput label="Tipo de Acto" field={form.sucesion.adjudicatarioTipoActo} onChange={(v) => updateField(['sucesion', 'adjudicatarioTipoActo'], v)} />
            </div>
          </div>

          {form.sucesion.apoderadoNombre.value && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Apoderado</p>
              <div className="grid md:grid-cols-3 gap-4">
                <TrackedInput label="Nombre" field={form.sucesion.apoderadoNombre} onChange={(v) => updateField(['sucesion', 'apoderadoNombre'], v)} />
                <TrackedInput label="Cédula" field={form.sucesion.apoderadoCedula} onChange={(v) => updateField(['sucesion', 'apoderadoCedula'], v)} />
                <TrackedInput label="Tarjeta Profesional" field={form.sucesion.apoderadoTarjeta} onChange={(v) => updateField(['sucesion', 'apoderadoTarjeta'], v)} />
              </div>
            </div>
          )}

          {(form.sucesion.contactoCorreo.value || form.sucesion.contactoTelefono.value) && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Contacto Protocolizado</p>
              <div className="grid md:grid-cols-2 gap-4">
                <TrackedInput label="Correo" field={form.sucesion.contactoCorreo} onChange={(v) => updateField(['sucesion', 'contactoCorreo'], v)} />
                <TrackedInput label="Teléfono" field={form.sucesion.contactoTelefono} onChange={(v) => updateField(['sucesion', 'contactoTelefono'], v)} />
              </div>
            </div>
          )}

          {(form.sucesion.activoBrutoInventariado.value || form.sucesion.avaluo2025.value) && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Valores</p>
              <div className="grid md:grid-cols-2 gap-4">
                <TrackedInput label="Activo Bruto Inventariado" field={form.sucesion.activoBrutoInventariado} onChange={(v) => updateField(['sucesion', 'activoBrutoInventariado'], v)} />
                <TrackedInput label="Avalúo 2025" field={form.sucesion.avaluo2025} onChange={(v) => updateField(['sucesion', 'avaluo2025'], v)} />
              </div>
            </div>
          )}

          {form.sucesion.inmueblesAdjudicados.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Inmuebles Adjudicados ({form.sucesion.inmueblesAdjudicados.length})</p>
              <div className="space-y-2">{form.sucesion.inmueblesAdjudicados.map((inm, i) => (
                <div key={i} className="bg-slate-50 rounded-lg px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium text-slate-700">{inm.tipo || inm.descripcion || 'Inmueble'}</span>
                      <span className="text-slate-400 ml-2">Mat. {inm.matricula}</span>
                      {inm.chip && <span className="text-slate-400 ml-2">CHIP {inm.chip}</span>}
                    </div>
                    {inm.avaluo && <span className="text-emerald-600 font-medium">{inm.avaluo}</span>}
                  </div>
                  {inm.direccion && <p className="text-xs text-slate-400 mt-1">{inm.direccion}</p>}
                  <div className="flex gap-3 mt-1 text-xs text-slate-400">
                    {inm.areaPrivada && <span>Área: {inm.areaPrivada}</span>}
                    {inm.coeficiente && <span>Coef: {inm.coeficiente}</span>}
                  </div>
                </div>
              ))}</div>
            </div>
          )}
        </Section>
      )}

      {/* ── Financiero ─────────────────────────────────────────── */}
      <Section id="financiero" title="Datos Financieros" subtitle="Precio, predial, valorización"
        icon={<DollarSign className="w-5 h-5 text-green-600" />} iconBg="bg-green-100" headerBg="bg-green-50/50"
        badge={form.financiero.predialAlDia === true
          ? <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200"><CheckCircle className="w-3 h-3" /> Al día</span>
          : form.financiero.predialAlDia === false
            ? <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200"><AlertTriangle className="w-3 h-3" /> Con deuda</span>
            : null}>

        {/* 🟢 Precio */}
        <div className="grid md:grid-cols-2 gap-4">
          <TrackedInput label="Precio de Venta" field={form.financiero.precioTotal} onChange={(v) => updateField(['financiero', 'precioTotal'], v)} />
          <TrackedInput label="Precio en Letras" field={form.financiero.precioLetras} onChange={(v) => updateField(['financiero', 'precioLetras'], v)} />
        </div>
        <TrackedInput label="Forma de Pago" field={form.financiero.formaPago} onChange={(v) => updateField(['financiero', 'formaPago'], v)} />

        {form.financiero.precioDesglose.length > 0 && (
          <div className="space-y-1">{form.financiero.precioDesglose.map((d, i) => (
            <div key={i} className="flex justify-between bg-slate-50 rounded-lg px-4 py-2 text-sm">
              <span className="text-slate-600 capitalize">{d.concepto}</span>
              <span className="font-medium text-slate-800">{d.valor}</span>
            </div>
          ))}</div>
        )}

        {/* 🔴 MANUAL — payment split */}
        <div className="pt-3 border-t border-amber-100">
          <p className="text-xs text-amber-600 font-medium mb-3 flex items-center gap-1">
            <Pencil className="w-3 h-3" /> Desglose de pago (manual — cláusula cuarta)
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput label="a) Cuota inicial / pago de contado" field={form.financiero.cuotaInicial} onChange={(v) => updateField(['financiero', 'cuotaInicial'], v)} />
            <TrackedInput label="b) Monto financiado (crédito bancario)" field={form.financiero.montoFinanciado} onChange={(v) => updateField(['financiero', 'montoFinanciado'], v)} />
          </div>
        </div>

        {/* 🟢 Predial */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Impuesto Predial</p>
          <div className="grid md:grid-cols-3 gap-4">
            <TrackedInput label="Autoavalúo" field={form.financiero.predialAutoavaluo} onChange={(v) => updateField(['financiero', 'predialAutoavaluo'], v)} />
            <TrackedInput label="Impuesto" field={form.financiero.predialImpuesto} onChange={(v) => updateField(['financiero', 'predialImpuesto'], v)} />
            <TrackedInput label="Valor Pagado" field={form.financiero.predialValorPagado} onChange={(v) => updateField(['financiero', 'predialValorPagado'], v)} />
          </div>
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <TrackedInput label="Descuentos" field={form.financiero.predialDescuentos} onChange={(v) => updateField(['financiero', 'predialDescuentos'], v)} />
            <TrackedInput label="Vigencia" field={form.financiero.predialVigencia} onChange={(v) => updateField(['financiero', 'predialVigencia'], v)} />
            <TrackedInput label="Fecha Pago" field={form.financiero.predialFechaPago} onChange={(v) => updateField(['financiero', 'predialFechaPago'], v)} />
          </div>
        </div>

        {/* 🟢 Valorización */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-3">Valorización</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              {form.financiero.valorizacionTieneDeuda === false
                ? <><CheckCircle className="w-5 h-5 text-emerald-500" /><span className="text-sm text-emerald-700 font-medium">Sin deudas</span></>
                : form.financiero.valorizacionTieneDeuda === true
                  ? <><AlertTriangle className="w-5 h-5 text-red-500" /><span className="text-sm text-red-700 font-medium">Con deudas</span></>
                  : <span className="text-sm text-slate-400">Sin información</span>}
            </div>
            <TrackedInput label="Vencimiento Certificado" field={form.financiero.valorizacionVencimiento} onChange={(v) => updateField(['financiero', 'valorizacionVencimiento'], v)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <TrackedInput label="Acuerdo" field={form.financiero.valorizacionAcuerdo} onChange={(v) => updateField(['financiero', 'valorizacionAcuerdo'], v)} />
            <TrackedInput label="No. Certificado" field={form.financiero.valorizacionCertificadoNumero} onChange={(v) => updateField(['financiero', 'valorizacionCertificadoNumero'], v)} />
          </div>
        </div>
      </Section>

      {/* ── Hipoteca ───────────────────────────────────────────── */}
      {form.hipoteca.tieneHipoteca && (
        <Section id="hipoteca" title="Crédito Hipotecario" subtitle="Banco, crédito, poder bancario"
          icon={<CreditCard className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-100" headerBg="bg-purple-50/50"
          badge={form.hipoteca.poderVigente === true
            ? <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200"><CheckCircle className="w-3 h-3" /> Poder vigente</span>
            : form.hipoteca.poderVigente === false
              ? <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200"><AlertTriangle className="w-3 h-3" /> Poder no vigente</span>
              : null}>

          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput label="Entidad Bancaria" field={form.hipoteca.bancoNombre} onChange={(v) => updateField(['hipoteca', 'bancoNombre'], v)} />
            <TrackedInput label="NIT del Banco" field={form.hipoteca.bancoNit} onChange={(v) => updateField(['hipoteca', 'bancoNit'], v)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <TrackedInput label="Monto Aprobado" field={form.hipoteca.montoAprobado} onChange={(v) => updateField(['hipoteca', 'montoAprobado'], v)} />
            <TrackedInput label="Monto en Letras" field={form.hipoteca.montoLetras} onChange={(v) => updateField(['hipoteca', 'montoLetras'], v)} />
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            <TrackedInput label="Plazo (meses)" field={form.hipoteca.plazoMeses} onChange={(v) => updateField(['hipoteca', 'plazoMeses'], v)} />
            <TrackedInput label="No. Cuotas" field={form.hipoteca.numeroCuotas} onChange={(v) => updateField(['hipoteca', 'numeroCuotas'], v)} />
            <TrackedInput label="Sistema de Pago" field={form.hipoteca.sistemaPago} onChange={(v) => updateField(['hipoteca', 'sistemaPago'], v)} />
            <TrackedInput label="Tasa de Interés" field={form.hipoteca.tasaInteres} onChange={(v) => updateField(['hipoteca', 'tasaInteres'], v)} />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Carta de Crédito</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput label="Fecha" field={form.hipoteca.cartaFecha} onChange={(v) => updateField(['hipoteca', 'cartaFecha'], v)} />
              <TrackedInput label="Firmante" field={form.hipoteca.firmante} onChange={(v) => updateField(['hipoteca', 'firmante'], v)} />
              <TrackedInput label="Cargo" field={form.hipoteca.firmanteCargo} onChange={(v) => updateField(['hipoteca', 'firmanteCargo'], v)} />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <TrackedInput label="Inmueble (dirección)" field={form.hipoteca.inmuebleDireccionCarta} onChange={(v) => updateField(['hipoteca', 'inmuebleDireccionCarta'], v)} />
              <TrackedInput label="Conjunto" field={form.hipoteca.inmuebleConjuntoCarta} onChange={(v) => updateField(['hipoteca', 'inmuebleConjuntoCarta'], v)} />
            </div>
          </div>

          {form.hipoteca.hipotecaExistenteBanco.value && (
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-3">Hipoteca Existente (Escritura Anterior)</p>
              <div className="grid md:grid-cols-2 gap-4">
                <TrackedInput label="Banco" field={form.hipoteca.hipotecaExistenteBanco} onChange={(v) => updateField(['hipoteca', 'hipotecaExistenteBanco'], v)} />
                <TrackedInput label="Estado" field={form.hipoteca.hipotecaExistenteEstado} onChange={(v) => updateField(['hipoteca', 'hipotecaExistenteEstado'], v)} />
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500 mb-3">Poder Bancario</p>
            <div className="grid md:grid-cols-3 gap-4">
              <TrackedInput label="Poderdante" field={form.hipoteca.poderdanteNombre} onChange={(v) => updateField(['hipoteca', 'poderdanteNombre'], v)} />
              <TrackedInput label="C.C." field={form.hipoteca.poderdanteCedula} onChange={(v) => updateField(['hipoteca', 'poderdanteCedula'], v)} />
              <TrackedInput label="Cargo" field={form.hipoteca.poderdanteCargo} onChange={(v) => updateField(['hipoteca', 'poderdanteCargo'], v)} />
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <TrackedInput label="Apoderado" field={form.hipoteca.apoderadoNombre} onChange={(v) => updateField(['hipoteca', 'apoderadoNombre'], v)} />
              <TrackedInput label="C.C." field={form.hipoteca.apoderadoCedula} onChange={(v) => updateField(['hipoteca', 'apoderadoCedula'], v)} />
              <TrackedInput label="Lugar Exp." field={form.hipoteca.apoderadoLugarExpedicion} onChange={(v) => updateField(['hipoteca', 'apoderadoLugarExpedicion'], v)} />
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <TrackedInput label="EP Poder No." field={form.hipoteca.escrituraPoderNumero} onChange={(v) => updateField(['hipoteca', 'escrituraPoderNumero'], v)} />
              <TrackedInput label="Fecha" field={form.hipoteca.escrituraPoderFecha} onChange={(v) => updateField(['hipoteca', 'escrituraPoderFecha'], v)} />
              <TrackedInput label="Notaría" field={form.hipoteca.escrituraPoderNotaria} onChange={(v) => updateField(['hipoteca', 'escrituraPoderNotaria'], v)} />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <TrackedInput label="No. Certificación" field={form.hipoteca.certificacionNumero} onChange={(v) => updateField(['hipoteca', 'certificacionNumero'], v)} />
              <TrackedInput label="Fecha Certificación" field={form.hipoteca.certificacionFecha} onChange={(v) => updateField(['hipoteca', 'certificacionFecha'], v)} />
            </div>
            {form.hipoteca.poderObservaciones.value && (
              <TrackedInput label="Observaciones" field={form.hipoteca.poderObservaciones} onChange={(v) => updateField(['hipoteca', 'poderObservaciones'], v)} multiline rows={2} />
            )}
          </div>
        </Section>
      )}

      {/* ── Legend ──────────────────────────────────────────────── */}
      <div className="bg-slate-50 rounded-xl p-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-100 border border-emerald-200" />
          <span className="text-slate-600">🟢 Extraído automáticamente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-50 border border-amber-200" />
          <span className="text-slate-600">🟡 Auto-llenado, verificar</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white border border-slate-200" />
          <span className="text-slate-600">🔴 Requiere input manual</span>
        </div>
      </div>
    </motion.div>
  )
}