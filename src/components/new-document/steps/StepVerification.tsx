// =============================================================================
//  StepVerification.tsx — Paso 3: Verificación final antes de guardar
//  Resumen de todo + warnings + stats de extracción
// =============================================================================

import { motion } from 'framer-motion'
import {
  User,
  Users,
  Building,
  MapPin,
  Home,
  CreditCard,
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Scale,
  DollarSign,
  Shield,
  BarChart3,
} from 'lucide-react'
import type { FormularioCompleto } from '../../../utils/formMapper'

// ---------------------------------------------------------------------------
//  Props
// ---------------------------------------------------------------------------

interface StepVerificationProps {
  formData: FormularioCompleto
  tipoEscritura: 'compraventa_simple' | 'compraventa_hipoteca'
  esPropiedadHorizontal: boolean
  extractionStats: {
    totalFiles: number
    successCount: number
    failedCount: number
    totalWarnings: number
  }
}

// ---------------------------------------------------------------------------
//  Sub-components
// ---------------------------------------------------------------------------

function SummaryRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between py-2">
      <span className="text-sm text-slate-500 flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span className="text-sm font-medium text-slate-800 text-right max-w-[60%]">
        {value || '—'}
      </span>
    </div>
  )
}

function StatusBadge({ ok, labelOk, labelBad }: { ok: boolean | null; labelOk: string; labelBad: string }) {
  if (ok === null) return <span className="text-xs text-slate-400">Sin información</span>
  return ok ? (
    <span className="inline-flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
      <CheckCircle className="w-3 h-3" /> {labelOk}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
      <XCircle className="w-3 h-3" /> {labelBad}
    </span>
  )
}

// ---------------------------------------------------------------------------
//  Component
// ---------------------------------------------------------------------------

export default function StepVerification({
  formData,
  tipoEscritura,
  esPropiedadHorizontal,
  extractionStats,
}: StepVerificationProps) {
  const form = formData

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-800">Verificación Final</h2>
        <p className="text-slate-500 mt-1">
          Revisa el resumen antes de guardar el documento
        </p>
      </div>

      {/* ================================================================= */}
      {/*  Extraction Stats                                                  */}
      {/* ================================================================= */}

      <div className="grid grid-cols-4 gap-3">
        {[
          {
            label: 'Archivos',
            value: `${extractionStats.successCount}/${extractionStats.totalFiles}`,
            icon: <FileText className="w-4 h-4" />,
            color: 'text-primary bg-primary/10',
          },
          {
            label: 'Exitosos',
            value: String(extractionStats.successCount),
            icon: <CheckCircle className="w-4 h-4" />,
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            label: 'Fallidos',
            value: String(extractionStats.failedCount),
            icon: <XCircle className="w-4 h-4" />,
            color: extractionStats.failedCount > 0 ? 'text-red-600 bg-red-50' : 'text-slate-400 bg-slate-50',
          },
          {
            label: 'Advertencias',
            value: String(form.warnings.length),
            icon: <AlertTriangle className="w-4 h-4" />,
            color: form.warnings.length > 0 ? 'text-amber-600 bg-amber-50' : 'text-slate-400 bg-slate-50',
          },
        ].map((stat, i) => (
          <div key={i} className={`rounded-xl p-3 text-center ${stat.color}`}>
            <div className="flex justify-center mb-1">{stat.icon}</div>
            <p className="text-lg font-bold">{stat.value}</p>
            <p className="text-xs opacity-70">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ================================================================= */}
      {/*  Warnings                                                          */}
      {/* ================================================================= */}

      {form.warnings.length > 0 && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">
                {form.warnings.length} advertencia{form.warnings.length > 1 ? 's' : ''} detectada{form.warnings.length > 1 ? 's' : ''}
              </p>
              <div className="mt-2 space-y-1.5">
                {form.warnings.map((w, i) => (
                  <p key={i} className="text-sm text-amber-700">{w}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/*  Summary sections                                                  */}
      {/* ================================================================= */}

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">

        {/* Config */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" />
            Configuración
          </h3>
          <div className="space-y-1">
            <SummaryRow
              label="Tipo de Escritura"
              value={tipoEscritura === 'compraventa_simple' ? 'Compraventa Simple' : 'Compraventa con Hipoteca'}
            />
            <SummaryRow
              label="Propiedad Horizontal"
              value={esPropiedadHorizontal ? 'Sí' : 'No'}
            />
          </div>
        </div>

        {/* Vendedores */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-amber-500" />
            Parte Vendedora ({form.vendedores.length})
          </h3>
          <div className="space-y-3">
            {form.vendedores.map((v, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-2.5">
                <User className="w-4 h-4 text-slate-400" />
                <div className="flex-1">
                  <span className="text-sm text-slate-700 font-medium">
                    {v.nombres.value} {v.apellidos.value}
                  </span>
                  <span className="text-sm text-slate-400 ml-2">
                    C.C. {v.numeroCedula.value || '(pendiente)'}
                  </span>
                </div>
                {v.estadoCivil.value && (
                  <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded">
                    {v.estadoCivil.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Compradores */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-500" />
            Parte {tipoEscritura === 'compraventa_hipoteca' ? 'Compradora / Hipotecante' : 'Compradora'} ({form.compradores.length})
          </h3>
          <div className="space-y-3">
            {form.compradores.map((c, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-4 py-2.5">
                <User className="w-4 h-4 text-slate-400" />
                <div className="flex-1">
                  <span className="text-sm text-slate-700 font-medium">
                    {c.nombres.value} {c.apellidos.value}
                  </span>
                  <span className="text-sm text-slate-400 ml-2">
                    C.C. {c.numeroCedula.value || '(pendiente)'}
                  </span>
                </div>
                {c.estadoCivil.value && (
                  <span className="text-xs text-slate-400 bg-white px-2 py-0.5 rounded">
                    {c.estadoCivil.value}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Inmuebles */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Building className="w-4 h-4 text-primary" />
            Inmueble{form.inmuebles.length > 1 ? 's' : ''} ({form.inmuebles.length})
          </h3>
          <div className="space-y-4">
            {form.inmuebles.map((inm, i) => (
              <div key={i} className="space-y-1">
                {form.inmuebles.length > 1 && (
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-1">
                    {inm.tipo.value || `Inmueble ${i + 1}`}
                  </p>
                )}
                <SummaryRow
                  label="Dirección"
                  value={inm.direccion.value}
                  icon={<MapPin className="w-3.5 h-3.5" />}
                />
                <SummaryRow
                  label="Matrícula"
                  value={inm.matriculaInmobiliaria.value}
                />
                <SummaryRow
                  label="CHIP"
                  value={inm.chip.value}
                />
                <SummaryRow
                  label="Área"
                  value={
                    [inm.areaPrivada.value && `${inm.areaPrivada.value} M² privada`, inm.areaConstruida.value && `${inm.areaConstruida.value} M² construida`]
                      .filter(Boolean)
                      .join(' | ') || '—'
                  }
                  icon={<Home className="w-3.5 h-3.5" />}
                />
                {esPropiedadHorizontal && inm.nombreConjunto.value && (
                  <SummaryRow
                    label="Conjunto"
                    value={`${inm.nombreConjunto.value} — Coef. ${inm.coeficiente.value}%`}
                    icon={<Building className="w-3.5 h-3.5" />}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tradición */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-500" />
            Tradición
          </h3>
          <div className="space-y-1">
            <SummaryRow
              label="Propietario actual"
              value={`${form.tradicion.propietarioActual.value} — ${form.tradicion.tipoAdquisicion.value}`}
            />
            <SummaryRow
              label="Última escritura"
              value={`EP ${form.tradicion.ultimaEscrituraNumero.value} — ${form.tradicion.ultimaEscrituraFecha.value} — ${form.tradicion.ultimaEscrituraNotaria.value}`}
            />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-500">Gravámenes</span>
              <StatusBadge
                ok={!form.tradicion.tieneGravamenes}
                labelOk="Sin gravámenes"
                labelBad="Gravámenes activos"
              />
            </div>
          </div>
        </div>

        {/* Sucesión (if applicable) */}
        {form.sucesion.haySucesion && (
          <div className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <Scale className="w-4 h-4 text-pink-500" />
              Sucesión
            </h3>
            <div className="space-y-1">
              <SummaryRow
                label="Causante"
                value={`${form.sucesion.causanteNombre.value} (C.C. ${form.sucesion.causanteCedula.value})`}
              />
              <SummaryRow
                label="Fallecimiento"
                value={form.sucesion.causanteFechaFallecimiento.value}
              />
              <SummaryRow
                label="Adjudicatario"
                value={`${form.sucesion.adjudicatarioNombre.value} — ${form.sucesion.adjudicatarioPorcentaje.value}`}
              />
              {form.sucesion.huboCesion && (
                <SummaryRow
                  label="Cesión de derechos"
                  value={`A favor de ${form.sucesion.cesionarioFinal.value} — EP ${form.sucesion.escrituraCesion.value}`}
                />
              )}
              <SummaryRow
                label="Escritura sucesión"
                value={`EP ${form.sucesion.escrituraNumero.value} — ${form.sucesion.escrituraFecha.value} — ${form.sucesion.escrituraNotaria.value}`}
              />
            </div>
          </div>
        )}

        {/* Financiero */}
        <div className="p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-500" />
            Datos Financieros
          </h3>
          <div className="space-y-1">
            <SummaryRow
              label="Precio de venta"
              value={form.financiero.precioTotal.value ? `$${form.financiero.precioTotal.value}` : '—'}
            />
            <SummaryRow
              label="Autoavalúo"
              value={form.financiero.predialAutoavaluo.value ? `$${form.financiero.predialAutoavaluo.value}` : '—'}
            />
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-500">Predial</span>
              <StatusBadge
                ok={form.financiero.predialAlDia}
                labelOk="Al día"
                labelBad="Con deuda"
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-500">Valorización</span>
              <StatusBadge
                ok={form.financiero.valorizacionTieneDeuda === null ? null : !form.financiero.valorizacionTieneDeuda}
                labelOk="Sin deudas"
                labelBad="Con deudas"
              />
            </div>
          </div>
        </div>

        {/* Hipoteca */}
        {form.hipoteca.tieneHipoteca && (
          <div className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-purple-500" />
              Crédito Hipotecario
            </h3>
            <div className="space-y-1">
              <SummaryRow label="Banco" value={form.hipoteca.bancoNombre.value} />
              <SummaryRow label="NIT" value={form.hipoteca.bancoNit.value} />
              <SummaryRow
                label="Monto aprobado"
                value={form.hipoteca.montoAprobado.value ? `$${form.hipoteca.montoAprobado.value}` : '—'}
              />
              <SummaryRow label="Plazo" value={`${form.hipoteca.plazoMeses.value} meses`} />
              <SummaryRow label="Tasa" value={form.hipoteca.tasaInteres.value} />
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-500">Poder bancario</span>
                <StatusBadge
                  ok={form.hipoteca.poderVigente}
                  labelOk="Vigente"
                  labelBad="No vigente"
                />
              </div>
              <SummaryRow
                label="Apoderado"
                value={`${form.hipoteca.apoderadoNombre.value} (C.C. ${form.hipoteca.apoderadoCedula.value})`}
              />
            </div>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/*  Final action box                                                  */}
      {/* ================================================================= */}

      <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800">Verifica la información</p>
            <p className="text-sm text-amber-700 mt-1">
              Asegúrate de que todos los datos sean correctos antes de guardar.
              Puedes volver al paso anterior para editar cualquier campo.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-primary/5 rounded-2xl p-5 border border-primary/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-primary">Listo para guardar</p>
            <p className="text-sm text-slate-600 mt-1">
              El documento se guardará como borrador. Podrás descargarlo en formato Word (.docx)
              desde el historial para revisión final antes de la firma.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
