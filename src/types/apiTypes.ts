// =============================================================================
//  api-types.ts — Types matching the Notarial Document Extraction API v4.0.0
//  Updated to match actual nested API response structures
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
  | 'unknown'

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
  unknown: 'Documento No Identificado',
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
  unknown: '❓',
}

// ---------------------------------------------------------------------------
//  Shared Sub-schemas
// ---------------------------------------------------------------------------

export interface PersonaEscritura {
  nombre: string
  cedula?: string | null
  lugar_expedicion?: string | null
  estado_civil?: string | null
  cargo?: string | null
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

export interface CTLFolioInfo {
  matricula: string
  chip: string
  cedula_catastral?: string | null
  circulo_registral?: string | null
}

export interface CTLInmueble {
  direccion?: string | null
  direccion_catastral?: string | null
  conjunto?: string | null
  area_apartamento?: string | null
  area_parqueadero?: string | null
  coeficiente_apartamento?: string | null
  coeficiente_parqueadero?: string | null
}

export interface CTLPropietarioActual {
  nombre: string
  cedula?: string | null
  desde_anotacion?: string | null
  tipo_adquisicion?: string | null
}

export interface CTLGravamenes {
  tiene: boolean
  detalle?: string | null
}

export interface CTLEscrituraClave {
  concepto: string
  numero: string
  fecha: string
  notaria: string
}

export interface CTLTradicionItem {
  anotacion: string
  tipo: string
  de: string | Array<Record<string, string>>
  a: string
  fecha: string
}

export interface CTLFields {
  folio_apartamento?: CTLFolioInfo | null
  folio_parqueadero?: CTLFolioInfo | null
  folio_base_conjunto?: string | null
  inmueble?: CTLInmueble | null
  propietario_actual: CTLPropietarioActual
  gravamenes_activos: CTLGravamenes
  escrituras_clave?: CTLEscrituraClave[] | null
  tradicion?: CTLTradicionItem[] | null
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
  direccion?: string | null
  area_privada?: string | null
  coeficiente?: string | null
  conjunto?: string | null
  linderos?: string | null
}

export interface PrecioEscritura {
  total: string
  letras?: string | null
  desglose?: Record<string, string> | null
  forma_pago?: string | null
}

export interface HipotecaExistente {
  tiene: boolean
  banco?: string | null
  monto?: string | null
  estado?: string | null
  detalle?: Record<string, unknown> | null
}

export interface HipotecaNueva {
  tiene: boolean
  banco?: string | null
  monto?: string | null
}

export interface DatosJuridicos {
  afectacion_vivienda_familiar?: string | null
  folios_registrados?: string[] | null
  escritura_adquisicion_anterior?: {
    numero?: string | null
    fecha?: string | null
    notaria?: string | null
  } | null
}

export interface EscrituraFields {
  escritura: EscrituraInfo
  vendedor?: PersonaEscritura | null
  vendedores?: PersonaEscritura[] | null
  comprador?: PersonaEscritura | null
  apoderado?: PersonaEscritura | null
  inmuebles?: InmuebleEscritura[] | null
  datos_juridicos?: DatosJuridicos | null
  precio?: PrecioEscritura | null
  hipoteca_existente?: HipotecaExistente | null
  hipoteca_nueva?: HipotecaNueva | null
}

// ---------------------------------------------------------------------------
//  Sucesión Fields
// ---------------------------------------------------------------------------

export interface Causante {
  nombre: string
  cedula?: string | null
  fecha_fallecimiento?: string | null
  lugar_fallecimiento?: string | null
}

export interface ConyugeSuperstite {
  nombre: string
  cedula?: string | null
  estado_civil_actual?: string | null
  fecha_matrimonio?: string | null
}

export interface Heredero {
  nombre: string
  cedula?: string | null
  parentesco?: string | null
}

export interface CesionDerechos {
  hubo_cesion: boolean
  cedentes?: string | null
  cesionario_final?: string | null
  escritura_cesion?: {
    numero?: string | null
    fecha?: string | null
    notaria?: string | null
  } | string | null
  tipo_cesion?: string | null
}

export interface AdjudicatarioFinal {
  nombre: string
  cedula?: string | null
  tipo_acto?: string | null
}

export interface InmuebleAdjudicado {
  tipo?: string | null
  descripcion?: string | null
  matricula: string
  direccion?: string | null
  cedula_catastral?: string | null
  chip?: string | null
  coeficiente?: string | null
  area_privada?: string | null
  area_total?: string | null
  piso?: string | null
  avaluo?: string | null
}

export interface SucesionFields {
  escritura: EscrituraInfo
  causante: Causante
  conyuge_superstite?: ConyugeSuperstite | null
  herederos_originales?: Heredero[] | null
  cesion_derechos?: CesionDerechos | null
  apoderado?: PersonaEscritura | null
  contacto_protocolizado?: {
    correo?: string | null
    telefono?: string | null
  } | null
  adjudicatario_final?: AdjudicatarioFinal | null
  inmuebles_adjudicados?: InmuebleAdjudicado[] | null
  activo_bruto_inventariado?: string | null
  avaluo_2025?: string | null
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
  nombre_conjunto?: string | null
}

export interface DocumentoInfo {
  fecha: string
  vigencia?: string | null
}

export interface FirmanteInfo {
  nombre: string
  cargo?: string | null
}

export interface CartaCreditoFields {
  banco: BancoInfo
  beneficiario: PersonaEscritura
  credito: CreditoInfo
  inmueble: InmuebleCarta
  documento: DocumentoInfo
  firmante?: FirmanteInfo | null
}

// ---------------------------------------------------------------------------
//  Poder Bancario Fields
// ---------------------------------------------------------------------------

export interface PoderdanteInfo {
  nombre: string
  cedula?: string | null
  lugar_expedicion?: string | null
  cargo?: string | null
}

export interface EscrituraPoder {
  numero: string
  fecha: string
  notaria: string
}

export interface EstadoPoder {
  vigente: boolean
  revocado?: boolean | null
  modificado?: boolean | null
  observaciones?: string | null
}

export interface CertificacionPoder {
  numero?: string | null
  fecha?: string | null
}

export interface PoderBancarioFields {
  banco: BancoInfo
  poderdante: PoderdanteInfo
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

export interface PropietarioPredial {
  nombre: string
  cedula?: string | null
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
  propietario?: PropietarioPredial | null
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
  tiene_deuda?: boolean | null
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
//  Union & Type Guards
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

export function isCTLFields(f: unknown): f is CTLFields {
  const o = f as Record<string, unknown>
  return 'propietario_actual' in o && ('folio_apartamento' in o || 'inmueble' in o) && 'gravamenes_activos' in o
}
export function isCedulaFields(f: unknown): f is CedulaFields {
  const o = f as Record<string, unknown>
  return 'apellidos' in o && 'nombres' in o && 'numero_cedula' in o
}
export function isEscrituraFields(f: unknown): f is EscrituraFields {
  const o = f as Record<string, unknown>
  return 'escritura' in o && ('vendedor' in o || 'vendedores' in o) && ('precio' in o || 'inmuebles' in o)
}
export function isSucesionFields(f: unknown): f is SucesionFields {
  const o = f as Record<string, unknown>
  return 'causante' in o && ('adjudicatario_final' in o || 'herederos_originales' in o || 'inmuebles_adjudicados' in o)
}
export function isCartaCreditoFields(f: unknown): f is CartaCreditoFields {
  const o = f as Record<string, unknown>
  return 'credito' in o && 'beneficiario' in o && 'banco' in o
}
export function isPoderBancarioFields(f: unknown): f is PoderBancarioFields {
  const o = f as Record<string, unknown>
  return 'poderdante' in o && 'apoderado' in o && 'escritura_poder' in o
}
export function isPredialFields(f: unknown): f is PredialFields {
  const o = f as Record<string, unknown>
  return 'predio' in o && 'valores' in o && 'vigencia' in o
}
export function isEstadoCuentaFields(f: unknown): f is EstadoCuentaFields {
  const o = f as Record<string, unknown>
  return 'predio' in o && 'estado' in o && !('valorizacion' in o)
}
export function isValorizacionFields(f: unknown): f is ValorizacionFields {
  const o = f as Record<string, unknown>
  return 'predio' in o && 'valorizacion' in o && 'certificado' in o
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

export interface BatchResponse {
  user_id: string
  total_files: number
  successful: number
  failed: number
  results: BatchResultItem[]
}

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

export interface UserInfoResponse {
  user_id: string
  email?: string | null
  name?: string | null
  groups: string[]
}

// Chat response
export interface TranscribeChatResponse {
  success: boolean
  answer: string
  doc_ids_used?: string[]
  extraction_result?: Record<string, unknown> | null
  usage?: Record<string, number>
  user_id?: string | null
}

// Streaming events
export type StreamEvent =
  | { event: 'start'; total_files: number; user_id: string }
  | { event: 'processing'; file: string; progress: string }
  | { event: 'result'; file: string; success: boolean; data: BatchResultItem }
  | { event: 'complete'; total: number; successful: number; failed: number }

export interface ApiErrorResponse {
  detail: string
}