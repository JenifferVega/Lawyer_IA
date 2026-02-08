// =============================================================================
//  NewDocument.tsx — Wizard orchestrator for new document creation
//  Delegates to StepUpload, StepForms, StepVerification
// =============================================================================

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Check, ChevronRight, Loader2 } from 'lucide-react'
import { useExtraction } from '../../hooks/useExtraction'
import { useDocuments } from '../../context/DocumentContext'
import StepUpload from './steps/StepUpload'
import StepForms from './steps/StepForms'
import StepVerification from './steps/StepVerification'
import type { FormularioCompleto } from '../../utils/formMapper'
import type { PageType } from '../../App'

// ---------------------------------------------------------------------------
//  Types
// ---------------------------------------------------------------------------

type Step = 1 | 2 | 3
type DeedType = 'compraventa_simple' | 'compraventa_hipoteca'

interface NewDocumentProps {
  onNavigate: (page: PageType) => void
}

// ---------------------------------------------------------------------------
//  Steps config
// ---------------------------------------------------------------------------

const STEPS = [
  { numero: 1, titulo: 'Carga de Documentos', descripcion: 'Sube y clasifica los documentos' },
  { numero: 2, titulo: 'Datos Extraídos', descripcion: 'Verifica y edita la información' },
  { numero: 3, titulo: 'Verificación Final', descripcion: 'Revisa antes de generar' },
]

// ---------------------------------------------------------------------------
//  Component
// ---------------------------------------------------------------------------

export default function NewDocument({ onNavigate }: NewDocumentProps) {
  // Wizard state
  const [pasoActual, setPasoActual] = useState<Step>(1)
  const [guardando, setGuardando] = useState(false)

  // Extraction hook (manages classify → extract flow)
  const extraction = useExtraction()

  // Form data (populated after extraction, editable in step 2)
  const [formData, setFormData] = useState<FormularioCompleto | null>(null)

  // Infer transaction type from extracted documents
  const tipoEscritura: DeedType = extraction.extractedFiles.some(
    (ef) => ef.docType === 'carta_credito' || ef.docType === 'poder_bancario'
  )
    ? 'compraventa_hipoteca'
    : 'compraventa_simple'

  const esPropiedadHorizontal = formData?.inmuebles.some(
    (i) => i.nombreConjunto.value.trim() !== '' || i.coeficiente.value.trim() !== ''
  ) ?? false

  // Document context (for saving)
  const { agregarDocumento } = useDocuments()

  // -- Navigation --

  const handleNext = () => {
    if (pasoActual < 3) {
      setPasoActual((pasoActual + 1) as Step)
    }
  }

  const handlePrevious = () => {
    if (pasoActual > 1) {
      setPasoActual((pasoActual - 1) as Step)
    }
  }

  const handleExtractionComplete = () => {
    setPasoActual(2)
  }

  // -- Save --

  const handleSave = () => {
    if (!formData) return

    setGuardando(true)
    setTimeout(() => {
      // Convert FormularioCompleto → DocumentoEscritura for DocumentContext
      // This bridge will evolve when DocumentContext connects to a real API
      const titulo = buildTitle(tipoEscritura, formData)

      agregarDocumento({
        id: crypto.randomUUID(),
        titulo,
        tipoEscritura,
        estado: 'borrador',
        fechaCreacion: new Date(),
        fechaModificacion: new Date(),
        configuracion: { tipoEscritura, esPropiedadHorizontal },
        // Map from FormularioCompleto to legacy format
        vendedores: formData.vendedores.map(mapPersonToLegacy),
        compradores: formData.compradores.map(mapPersonToLegacy),
        datosInmueble: mapPropertyToLegacy(formData.inmuebles[0], esPropiedadHorizontal),
        datosTradicion: mapChainOfTitleToLegacy(formData.tradicion),
        datosHipoteca: tipoEscritura === 'compraventa_hipoteca'
          ? mapMortgageToLegacy(formData.hipoteca)
          : undefined,
        precioVenta: parseFloat(formData.financiero.precioTotal.value.replace(/\D/g, '')) || 0,
        precioVentaLetras: formData.financiero.precioLetras.value,
        documentosAdjuntos: {},
        tiempoGeneracion: 0,
        // Store the full form data for future use
        formularioCompleto: formData,
      })

      setGuardando(false)
      onNavigate('historial')
    }, 1000)
  }

  // -- Can advance from step 2? --

  const canAdvanceStep2 = () => {
    if (!formData) return false
    // At minimum: at least one vendedor with name and one comprador with name
    const tieneVendedor = formData.vendedores.some(
      (v) => v.nombres.value.trim() && v.apellidos.value.trim()
    )
    const tieneComprador = formData.compradores.some(
      (c) => c.nombres.value.trim() && c.apellidos.value.trim()
    )
    const tieneInmueble = formData.inmuebles.some(
      (i) => i.matriculaInmobiliaria.value.trim()
    )
    return tieneVendedor && tieneComprador && tieneInmueble
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => onNavigate('inicio')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al inicio
      </button>

      {/* Step indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          {STEPS.map((paso, index) => {
            const isActive = paso.numero === pasoActual
            const isCompleted = paso.numero < pasoActual
            return (
              <div key={paso.numero} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all
                      ${isActive || isCompleted ? 'bg-primary text-white' : 'bg-slate-200 text-slate-500'}
                    `}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : paso.numero}
                  </div>
                  <span
                    className={`
                      text-sm mt-2 font-medium text-center
                      ${isActive ? 'text-primary' : 'text-slate-400'}
                    `}
                  >
                    {paso.titulo}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`
                      w-16 md:w-24 h-0.5 mx-2 transition-colors
                      ${paso.numero < pasoActual ? 'bg-primary' : 'bg-slate-200'}
                    `}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Step content */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
        <AnimatePresence mode="wait">
          {pasoActual === 1 && (
            <StepUpload
              key="step-1"
              extraction={extraction}
              onExtractionComplete={handleExtractionComplete}
            />
          )}

          {pasoActual === 2 && (
            <StepForms
              key="step-2"
              extractedFiles={extraction.extractedFiles}
              tipoEscritura={tipoEscritura}
              esPropiedadHorizontal={esPropiedadHorizontal}
              formData={formData}
              onFormDataChange={setFormData}
            />
          )}

          {pasoActual === 3 && formData && (
            <StepVerification
              key="step-3"
              formData={formData}
              tipoEscritura={tipoEscritura}
              esPropiedadHorizontal={esPropiedadHorizontal}
              extractionStats={{
                totalFiles: extraction.classifiedFiles.length,
                successCount: extraction.successCount,
                failedCount: extraction.failedCount,
                totalWarnings: extraction.totalWarnings,
              }}
            />
          )}
        </AnimatePresence>

        {/* Navigation buttons (only for steps 2 and 3) */}
        {pasoActual >= 2 && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={handlePrevious}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>

            {pasoActual === 2 ? (
              <button
                onClick={handleNext}
                disabled={!canAdvanceStep2()}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={guardando}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-all disabled:opacity-50"
              >
                {guardando ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Guardar Documento
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
//  Helpers: FormularioCompleto → Legacy types (bridge for DocumentContext)
// ---------------------------------------------------------------------------

function buildTitle(tipo: DeedType, form: FormularioCompleto): string {
  const tipoLabel = tipo === 'compraventa_simple' ? 'Compraventa Simple' : 'Compraventa con Hipoteca'
  const matricula = form.inmuebles[0]?.matriculaInmobiliaria.value || 'Borrador'
  return `${tipoLabel} - ${matricula}`
}

function mapPersonToLegacy(p: import('../../utils/formMapper').PersonaForm) {
  return {
    id: crypto.randomUUID(),
    nombres: p.nombres.value,
    apellidos: p.apellidos.value,
    tipoIdentificacion: 'cedula' as const,
    numeroIdentificacion: p.numeroCedula.value,
    lugarExpedicion: p.lugarExpedicion.value,
    estadoCivil: p.estadoCivil.value,
    direccionResidencia: p.direccionResidencia.value,
    telefono: p.telefono.value,
    email: p.email.value,
    confianzaOCR: p.nombres.source !== 'manual' ? 95 : 0,
  }
}

function mapPropertyToLegacy(
  i: import('../../utils/formMapper').InmuebleForm | undefined,
  esPH: boolean
) {
  if (!i) {
    return {
      direccion: '',
      matriculaInmobiliaria: '',
      cedulaCatastral: '',
      oficinaRegistro: '',
      zona: '',
      linderos: '',
      areaPrivada: '',
      areaConstruida: '',
      esPropiedadHorizontal: esPH,
      coeficiente: '',
      nombreConjunto: '',
    }
  }
  return {
    direccion: i.direccion.value,
    matriculaInmobiliaria: i.matriculaInmobiliaria.value,
    cedulaCatastral: i.cedulaCatastral.value,
    oficinaRegistro: i.circuloRegistral.value,
    zona: '',
    linderos: i.linderos.value,
    areaPrivada: i.areaPrivada.value,
    areaConstruida: i.areaConstruida.value,
    esPropiedadHorizontal: esPH,
    coeficiente: i.coeficiente.value,
    nombreConjunto: i.nombreConjunto.value,
  }
}

function mapChainOfTitleToLegacy(t: import('../../utils/formMapper').TradicionForm) {
  return {
    vendedorAnterior: '',
    vendedorAnteriorCC: '',
    compradorAnterior: t.propietarioActual.value,
    compradorAnteriorCC: t.propietarioCedula.value,
    numeroEscritura: t.ultimaEscrituraNumero.value,
    fechaEscritura: t.ultimaEscrituraFecha.value,
    notaria: t.ultimaEscrituraNotaria.value,
    ciudad: '',
  }
}

function mapMortgageToLegacy(h: import('../../utils/formMapper').HipotecaForm) {
  return {
    entidadBancaria: h.bancoNombre.value,
    numeroCartaCredito: '',
    montoCredito: parseFloat(h.montoAprobado.value.replace(/\D/g, '')) || 0,
    montoCreditoLetras: h.montoLetras.value,
    tasaInteres: h.tasaInteres.value,
    plazo: h.plazoMeses.value,
  }
}