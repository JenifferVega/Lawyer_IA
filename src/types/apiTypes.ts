// =============================================================================
//  api-types.ts — Tipos que reflejan exactamente los schemas del OpenAPI spec
//  de la Notarial Document Extraction API v2.0.0
// =============================================================================

// ---------------------------------------------------------------------------
//  Enums & Primitives
// ---------------------------------------------------------------------------

export type DocumentType =
  | 'ctl'
  | 'cedula'
  | 'escritura'
  | 'sucesion'
  | 'carta_credito'
  | 'poder_bancario'
  | 'predial'
  | 'estado_cuenta'
  | 'valorizacion'

// Friendly labels for UI
export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  ctl: 'Certificado de Tradición y Libertad',
  cedula: 'Cédula de Ciudadanía',
  escritura: 'Escritura Pública',
  sucesion: 'Escritura de Sucesión',
  carta_credito: 'Carta de Aprobación de Crédito',
  poder_bancario: 'Poder Bancario',
  predial: 'Predial Pagado',
  estado_cuenta: 'Estado de Cuenta Tributaria',
  valorizacion: 'Certificado de Valorización',
}

export const DOCUMENT_TYPE_ICONS: Record<DocumentType, string> = {
  ctl: '📜',
  cedula: '🪪',
  escritura: '📝',
  sucesion: '⚖️',
  carta_credito: '🏦',
  poder_bancario: '📋',
  predial: '🏛️',
  estado_cuenta: '🏢',
  valorizacion: '📊',
}

// ---------------------------------------------------------------------------
//  Shared / Reusable Sub-schemas
// ---------------------------------------------------------------------------

export interface PersonaEscritura {
  nombre: string
  cedula?: string | null
  lugar_expedicion?: string | null
}

export interface BancoInfo {
  nombre: string
  nit?: string | null
}

export interface EscrituraInfo {
  numero: string
  fecha: string
  notaria: string
}

// ---------------------------------------------------------------------------
//  CTL Fields
// ---------------------------------------------------------------------------

export interface CTLPropietarioActual {
  nombre: string
  cedula?: string | null
  desde_anotacion: string
  tipo_adquisicion: string
}

export interface CTLGravamenes {
  tiene: boolean
  detalle: string
}

export interface CTLUltimaEscritura {
  numero: string
  fecha: string
  notaria: string
  anotacion: string
}

export interface CTLTradicionItem {
  anotacion: string
  tipo: string
  de: string | Array<Record<string, string>>
  a: string
  fecha: string
}

export interface CTLFields {
  matricula_inmobiliaria: string
  matricula_base?: string | null
  chip: string
  direccion: string
  circulo_registral: string
  area?: string | null
  coeficiente?: string | null
  nombre_conjunto?: string | null
  propietario_actual: CTLPropietarioActual
  gravamenes_activos: CTLGravamenes
  ultima_escritura: CTLUltimaEscritura
  tradicion: CTLTradicionItem[]
}

// ---------------------------------------------------------------------------
//  Cédula Fields
// ---------------------------------------------------------------------------

export interface CedulaFields {
  apellidos: string
  nombres: string
  numero_cedula: string
  fecha_nacimiento?: string | null
  lugar_nacimiento?: string | null
  fecha_expedicion?: string | null
  lugar_expedicion?: string | null
  sexo?: string | null
  rh?: string | null
}

// ---------------------------------------------------------------------------
//  Escritura Fields
// ---------------------------------------------------------------------------

export interface InmuebleEscritura {
  tipo?: string | null
  matricula: string
  cedula_catastral?: string | null
  direccion: string
  area?: string | null
  coeficiente?: string | null
}

export interface PrecioEscritura {
  total: string
  letras?: string | null
}

export interface HipotecaEscritura {
  tiene: boolean
  banco?: string | null
  monto?: string | null
}

export interface EscrituraFields {
  escritura: EscrituraInfo
  vendedor: PersonaEscritura
  comprador: PersonaEscritura
  inmuebles: InmuebleEscritura[]
  precio: PrecioEscritura
  hipoteca_nueva?: HipotecaEscritura | null
}

// ---------------------------------------------------------------------------
//  Sucesión Fields
// ---------------------------------------------------------------------------

export interface Causante {
  nombre: string
  cedula?: string | null
  fecha_fallecimiento?: string | null
}

export interface Heredero {
  nombre: string
  parentesco?: string | null
}

export interface CesionDerechos {
  hubo_cesion: boolean
  cesionario_final?: string | null
  escritura_cesion?: string | null
}

export interface AdjudicatarioFinal {
  nombre: string
  cedula?: string | null
  porcentaje?: string | null
}

export interface InmuebleAdjudicado {
  tipo?: string | null
  matricula: string
  direccion?: string | null
  avaluo?: string | null
}

export interface SucesionFields {
  escritura: EscrituraInfo
  causante: Causante
  conyuge_superstite?: PersonaEscritura | null
  herederos_originales: Heredero[]
  cesion_derechos?: CesionDerechos | null
  adjudicatario_final: AdjudicatarioFinal
  inmuebles_adjudicados: InmuebleAdjudicado[]
}

// ---------------------------------------------------------------------------
//  Carta de Crédito Fields
// ---------------------------------------------------------------------------

export interface CreditoInfo {
  monto_aprobado: string
  monto_letras?: string | null
  plazo_meses?: string | null
  numero_cuotas?: string | null
  sistema_pago?: string | null
  tasa_interes?: string | null
}

export interface InmuebleCarta {
  direccion: string
  descripcion?: string | null
}

export interface DocumentoInfo {
  fecha: string
  vigencia?: string | null
}

export interface CartaCreditoFields {
  banco: BancoInfo
  beneficiario: PersonaEscritura
  credito: CreditoInfo
  inmueble: InmuebleCarta
  documento: DocumentoInfo
  firmante?: PersonaEscritura | null
}

// ---------------------------------------------------------------------------
//  Poder Bancario Fields
// ---------------------------------------------------------------------------

export interface EscrituraPoder {
  numero: string
  fecha: string
  notaria: string
}

export interface EstadoPoder {
  vigente: boolean
  revocado: boolean
  modificado: boolean
  observaciones?: string | null
}

export interface CertificacionPoder {
  numero?: string | null
  fecha?: string | null
}

export interface PoderBancarioFields {
  banco: BancoInfo
  poderdante: PersonaEscritura
  apoderado: PersonaEscritura
  escritura_poder: EscrituraPoder
  estado: EstadoPoder
  certificacion?: CertificacionPoder | null
}

// ---------------------------------------------------------------------------
//  Predial Fields
// ---------------------------------------------------------------------------

export interface PredioPredial {
  chip: string
  matricula?: string | null
  cedula_catastral?: string | null
  direccion?: string | null
  tipo?: string | null
  uso?: string | null
}

export interface ValoresPredial {
  autoavaluo?: string | null
  impuesto?: string | null
  valor_pagado?: string | null
  descuentos?: string | null
}

export interface VigenciaPredial {
  año: string
  fecha_pago?: string | null
}

export interface PredialFields {
  predio: PredioPredial
  propietario?: PersonaEscritura | null
  valores: ValoresPredial
  vigencia: VigenciaPredial
}

// ---------------------------------------------------------------------------
//  Estado de Cuenta Fields
// ---------------------------------------------------------------------------

export interface PredioEstado {
  chip: string
  matricula?: string | null
}

export interface EstadoDeuda {
  al_dia: boolean
  tiene_deuda: boolean
  saldo_deuda?: string | null
}

export interface EstadoCuentaFields {
  predio: PredioEstado
  estado: EstadoDeuda
  fecha_consulta?: string | null
}

// ---------------------------------------------------------------------------
//  Valorización Fields
// ---------------------------------------------------------------------------

export interface ValorizacionInfo {
  tiene_deuda: boolean
  valor_deuda?: string | null
  acuerdo?: string | null
}

export interface CertificadoInfo {
  fecha_expedicion?: string | null
  fecha_vencimiento?: string | null
  numero?: string | null
}

export interface ValorizacionFields {
  predio: PredioPredial
  valorizacion: ValorizacionInfo
  certificado: CertificadoInfo
}

// ---------------------------------------------------------------------------
//  Union type for all possible extracted fields
// ---------------------------------------------------------------------------

export type ExtractedFields =
  | CTLFields
  | CedulaFields
  | EscrituraFields
  | SucesionFields
  | CartaCreditoFields
  | PoderBancarioFields
  | PredialFields
  | EstadoCuentaFields
  | ValorizacionFields

// Type guards
export function isCTLFields(f: ExtractedFields): f is CTLFields {
  return 'matricula_inmobiliaria' in f && 'propietario_actual' in f
}
export function isCedulaFields(f: ExtractedFields): f is CedulaFields {
  return 'apellidos' in f && 'nombres' in f && 'numero_cedula' in f
}
export function isEscrituraFields(f: ExtractedFields): f is EscrituraFields {
  return 'vendedor' in f && 'comprador' in f && 'precio' in f
}
export function isSucesionFields(f: ExtractedFields): f is SucesionFields {
  return 'causante' in f && 'adjudicatario_final' in f
}
export function isCartaCreditoFields(f: ExtractedFields): f is CartaCreditoFields {
  return 'credito' in f && 'beneficiario' in f
}
export function isPoderBancarioFields(f: ExtractedFields): f is PoderBancarioFields {
  return 'poderdante' in f && 'apoderado' in f && 'escritura_poder' in f
}
export function isPredialFields(f: ExtractedFields): f is PredialFields {
  return 'predio' in f && 'valores' in f && 'vigencia' in f
}
export function isEstadoCuentaFields(f: ExtractedFields): f is EstadoCuentaFields {
  return 'predio' in f && 'estado' in f && !('valorizacion' in f)
}
export function isValorizacionFields(f: ExtractedFields): f is ValorizacionFields {
  return 'predio' in f && 'valorizacion' in f && 'certificado' in f
}

// ---------------------------------------------------------------------------
//  API Response Types
// ---------------------------------------------------------------------------

export interface ClassificationInfo {
  doc_type: DocumentType | string
  confidence: number
  signals: string[]
}

export interface EntityFound {
  text: string
  label: string
  score: number
  start: number
  end: number
  chunk_index: number
  context: string
}

export interface ExtractionStats {
  chunks_processed: number
  entities_found: number
  fields_extracted: number
}

// Single extraction response
export interface ExtractionResponse {
  success: boolean
  document_type: DocumentType
  filename: string
  fields: ExtractedFields
  stats: ExtractionStats
  entities: EntityFound[]
  warnings: string[]
  errors: string[]
  user_id?: string | null
}

// Batch result item
export interface BatchResultItem {
  filename: string
  success: boolean
  classification: ClassificationInfo
  fields: ExtractedFields | Record<string, unknown>
  stats?: ExtractionStats | null
  warnings: string[]
  errors: string[]
  error?: string | null
}

// Batch response
export interface BatchResponse {
  user_id: string
  total_files: number
  successful: number
  failed: number
  results: BatchResultItem[]
}

// Classify
export interface ClassifyResultItem {
  filename: string
  doc_type: DocumentType | string
  confidence: number
  signals: string[]
  preview?: string | null
  size_chars?: number | null
  error?: string | null
}

export interface ClassifyResponse {
  total_files: number
  results: ClassifyResultItem[]
}

// Document types endpoint
export interface DocumentTypeInfo {
  type: DocumentType
  name: string
  description: string
  needs_consolidation: boolean
}

export interface ProcessorInfo {
  type: DocumentType
  name: string
  needs_consolidation: boolean
}

export interface DocumentTypesResponse {
  types: DocumentTypeInfo[]
  processors: ProcessorInfo[]
}

export interface DocumentTypeDetailResponse {
  type: DocumentType
  name: string
  description: string
  needs_consolidation: boolean
  gliner_labels: string[]
}

// User info
export interface UserInfoResponse {
  user_id: string
  email?: string | null
  name?: string | null
  groups: string[]
}

// Streaming events from /extract/batch/stream
export type StreamEvent =
  | { event: 'start'; total_files: number; user_id: string }
  | { event: 'processing'; file: string; progress: string }
  | { event: 'result'; file: string; success: boolean; data: BatchResultItem }
  | { event: 'complete'; total: number; successful: number; failed: number }

// Error response
export interface ApiErrorResponse {
  detail: string
}