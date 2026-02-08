// =============================================================================
//  formMapper.ts — Mapea campos extraídos de la API a estado de formulario
//  Consolida data de múltiples documentos en secciones por concepto notarial
// =============================================================================

import type { ExtractedFile } from '../hooks/useExtraction'
import type {
  DocumentType,
  CTLFields,
  CedulaFields,
  EscrituraFields,
  SucesionFields,
  CartaCreditoFields,
  PoderBancarioFields,
  PredialFields,
  EstadoCuentaFields,
  ValorizacionFields,
} from '../types/apiTypes'
import {
  isCTLFields,
  isCedulaFields,
  isEscrituraFields,
  isSucesionFields,
  isCartaCreditoFields,
  isPoderBancarioFields,
  isPredialFields,
  isEstadoCuentaFields,
  isValorizacionFields,
} from '../types/apiTypes'

// ---------------------------------------------------------------------------
//  Form state types — organized by notarial concept
// ---------------------------------------------------------------------------

/** Source tracking: where did this value come from? */
export interface FieldSource {
  value: string
  source: DocumentType
  confidence?: number
}

/** A form field that tracks its origin */
export interface TrackedField {
  value: string
  source: DocumentType | 'manual'
  alternatives?: FieldSource[] // same field from other docs for cross-reference
}

function tracked(value: string | null | undefined, source: DocumentType): TrackedField {
  return { value: value ?? '', source }
}

function manual(value = ''): TrackedField {
  return { value, source: 'manual' }
}

// -- Persona (vendedor/comprador) --

export interface PersonaForm {
  nombres: TrackedField
  apellidos: TrackedField
  numeroCedula: TrackedField
  fechaNacimiento: TrackedField
  lugarNacimiento: TrackedField
  fechaExpedicion: TrackedField
  lugarExpedicion: TrackedField
  sexo: TrackedField
  rh: TrackedField
  estadoCivil: TrackedField
  direccionResidencia: TrackedField
  telefono: TrackedField
  email: TrackedField
  rol: 'vendedor' | 'comprador'
}

// -- Inmueble --

export interface InmuebleForm {
  // Identification
  matriculaInmobiliaria: TrackedField
  matriculaBase: TrackedField
  chip: TrackedField
  cedulaCatastral: TrackedField

  // Location
  direccion: TrackedField
  circuloRegistral: TrackedField
  nombreConjunto: TrackedField

  // Physical
  areaPrivada: TrackedField
  areaConstruida: TrackedField
  coeficiente: TrackedField
  linderos: TrackedField
  esPropiedadHorizontal: boolean

  // Type info
  tipo: TrackedField // apartamento, garaje, etc.
}

// -- Tradición --

export interface TradicionForm {
  propietarioActual: TrackedField
  propietarioCedula: TrackedField
  tipoAdquisicion: TrackedField
  desdeAnotacion: TrackedField

  // Última escritura registrada
  ultimaEscrituraNumero: TrackedField
  ultimaEscrituraFecha: TrackedField
  ultimaEscrituraNotaria: TrackedField

  // Gravámenes
  tieneGravamenes: boolean
  gravamenesDetalle: TrackedField

  // Cadena de tradición (anotaciones)
  tradicionItems: Array<{
    anotacion: string
    tipo: string
    de: string
    a: string
    fecha: string
  }>
}

// -- Sucesión (si aplica) --

export interface SucesionForm {
  haySucesion: boolean
  escrituraNumero: TrackedField
  escrituraFecha: TrackedField
  escrituraNotaria: TrackedField

  causanteNombre: TrackedField
  causanteCedula: TrackedField
  causanteFechaFallecimiento: TrackedField

  conyugeNombre: TrackedField
  conyugeCedula: TrackedField

  herederos: Array<{
    nombre: string
    parentesco: string
  }>

  huboCesion: boolean
  cesionarioFinal: TrackedField
  escrituraCesion: TrackedField

  adjudicatarioNombre: TrackedField
  adjudicatarioCedula: TrackedField
  adjudicatarioPorcentaje: TrackedField

  inmueblesAdjudicados: Array<{
    tipo: string
    matricula: string
    direccion: string
    avaluo: string
  }>
}

// -- Financiero --

export interface FinancieroForm {
  // Precio
  precioTotal: TrackedField
  precioLetras: TrackedField

  // Predial
  predialAutoavaluo: TrackedField
  predialValorPagado: TrackedField
  predialVigencia: TrackedField
  predialFechaPago: TrackedField

  // Estado de cuenta
  predialAlDia: boolean | null
  predialDeuda: TrackedField

  // Valorización
  valorizacionTieneDeuda: boolean | null
  valorizacionValorDeuda: TrackedField
  valorizacionVencimiento: TrackedField
}

// -- Hipoteca --

export interface HipotecaForm {
  tieneHipoteca: boolean

  // Banco
  bancoNombre: TrackedField
  bancoNit: TrackedField

  // Crédito
  montoAprobado: TrackedField
  montoLetras: TrackedField
  plazoMeses: TrackedField
  numeroCuotas: TrackedField
  sistemaPago: TrackedField
  tasaInteres: TrackedField

  // Poder bancario
  poderVigente: boolean | null
  poderdanteNombre: TrackedField
  poderdanteCedula: TrackedField
  apoderadoNombre: TrackedField
  apoderadoCedula: TrackedField
  escrituraPoderNumero: TrackedField
  escrituraPoderFecha: TrackedField
  escrituraPoderNotaria: TrackedField

  // Inmueble de la carta
  inmuebleDireccionCarta: TrackedField
}

// -- Complete form state --

export interface FormularioCompleto {
  vendedores: PersonaForm[]
  compradores: PersonaForm[]
  inmuebles: InmuebleForm[]
  tradicion: TradicionForm
  sucesion: SucesionForm
  financiero: FinancieroForm
  hipoteca: HipotecaForm
  warnings: string[]
}

// ---------------------------------------------------------------------------
//  Mapper function: ExtractedFiles → FormularioCompleto
// ---------------------------------------------------------------------------

export function mapExtractedToForm(
  extractedFiles: ExtractedFile[],
  tipoEscritura: 'compraventa_simple' | 'compraventa_hipoteca',
  esPropiedadHorizontal: boolean
): FormularioCompleto {
  const warnings: string[] = []

  // Get fields by type (first match)
  function getFields<T>(docType: DocumentType, guard: (f: unknown) => f is T): T | null {
    const found = extractedFiles.find(
      (ef) => ef.success && ef.docType === docType
    )
    if (!found) return null
    if (guard(found.fields)) return found.fields
    return null
  }

  // Get all fields of a type (multiple matches, e.g. multiple cédulas)
  function getAllFields<T>(docType: DocumentType, guard: (f: unknown) => f is T): T[] {
    return extractedFiles
      .filter((ef) => ef.success && ef.docType === docType)
      .map((ef) => ef.fields)
      .filter(guard)
  }

  // Extracted data
  const ctl = getFields<CTLFields>('ctl', isCTLFields)
  const cedulas = getAllFields<CedulaFields>('cedula', isCedulaFields)
  const escritura = getFields<EscrituraFields>('escritura', isEscrituraFields)
  const sucesionData = getFields<SucesionFields>('sucesion', isSucesionFields)
  const cartaCredito = getFields<CartaCreditoFields>('carta_credito', isCartaCreditoFields)
  const poderBancario = getFields<PoderBancarioFields>('poder_bancario', isPoderBancarioFields)
  const prediales = getAllFields<PredialFields>('predial', isPredialFields)
  const estadosCuenta = getAllFields<EstadoCuentaFields>('estado_cuenta', isEstadoCuentaFields)
  const valorizaciones = getAllFields<ValorizacionFields>('valorizacion', isValorizacionFields)

  // Collect warnings from all files
  extractedFiles.forEach((ef) => {
    ef.warnings.forEach((w) => warnings.push(`[${ef.filename}] ${w}`))
  })

  // -----------------------------------------------------------------------
  //  Map Personas
  // -----------------------------------------------------------------------

  // Try to identify which cédula is vendedor vs comprador
  // Heuristic: match against escritura vendedor/comprador names or CTL propietario
  const vendedores: PersonaForm[] = []
  const compradores: PersonaForm[] = []

  // Vendedor: match CTL propietario or escritura vendedor
  const vendedorName = ctl?.propietario_actual?.nombre ?? escritura?.vendedor?.nombre ?? ''
  const compradorName = escritura?.comprador?.nombre ?? cartaCredito?.beneficiario?.nombre ?? ''

  cedulas.forEach((cedula) => {
    const fullName = `${cedula.nombres} ${cedula.apellidos}`.toUpperCase()
    const persona: PersonaForm = {
      nombres: tracked(cedula.nombres, 'cedula'),
      apellidos: tracked(cedula.apellidos, 'cedula'),
      numeroCedula: tracked(cedula.numero_cedula, 'cedula'),
      fechaNacimiento: tracked(cedula.fecha_nacimiento, 'cedula'),
      lugarNacimiento: tracked(cedula.lugar_nacimiento, 'cedula'),
      fechaExpedicion: tracked(cedula.fecha_expedicion, 'cedula'),
      lugarExpedicion: tracked(cedula.lugar_expedicion, 'cedula'),
      sexo: tracked(cedula.sexo, 'cedula'),
      rh: tracked(cedula.rh, 'cedula'),
      estadoCivil: manual(),
      direccionResidencia: manual(),
      telefono: manual(),
      email: manual(),
      rol: 'vendedor', // default, will reassign below
    }

    // Match to vendedor or comprador by fuzzy name comparison
    const nameNormalized = fullName.replace(/\s+/g, ' ').trim()
    const vendedorNorm = vendedorName.replace(/\s+/g, ' ').trim().toUpperCase()
    const compradorNorm = compradorName.replace(/\s+/g, ' ').trim().toUpperCase()

    if (compradorNorm && nameContains(nameNormalized, compradorNorm)) {
      persona.rol = 'comprador'
      // Enrich from carta de crédito
      if (cartaCredito?.beneficiario) {
        persona.nombres.alternatives = [{
          value: cartaCredito.beneficiario.nombre,
          source: 'carta_credito',
        }]
      }
      compradores.push(persona)
    } else {
      persona.rol = 'vendedor'
      // Enrich from CTL
      if (ctl?.propietario_actual) {
        persona.nombres.alternatives = [{
          value: ctl.propietario_actual.nombre,
          source: 'ctl',
        }]
      }
      vendedores.push(persona)
    }
  })

  // If no cédulas matched, create empty personas from escritura/CTL names
  if (vendedores.length === 0 && vendedorName) {
    vendedores.push(emptyPersonaFrom(vendedorName, 'vendedor', ctl ? 'ctl' : 'escritura'))
  }
  if (compradores.length === 0 && compradorName) {
    compradores.push(emptyPersonaFrom(compradorName, 'comprador', cartaCredito ? 'carta_credito' : 'escritura'))
  }

  // -----------------------------------------------------------------------
  //  Map Inmuebles
  // -----------------------------------------------------------------------

  const inmuebles: InmuebleForm[] = []

  // Primary inmueble from CTL
  if (ctl) {
    inmuebles.push({
      matriculaInmobiliaria: tracked(ctl.matricula_inmobiliaria, 'ctl'),
      matriculaBase: tracked(ctl.matricula_base, 'ctl'),
      chip: tracked(ctl.chip, 'ctl'),
      cedulaCatastral: tracked(
        // CTL might have CHIP, escritura has full cédula catastral
        escritura?.inmuebles?.[0]?.cedula_catastral ?? prediales[0]?.predio?.cedula_catastral,
        escritura ? 'escritura' : 'predial'
      ),
      direccion: tracked(ctl.direccion, 'ctl'),
      circuloRegistral: tracked(ctl.circulo_registral, 'ctl'),
      nombreConjunto: tracked(ctl.nombre_conjunto, 'ctl'),
      areaPrivada: tracked(
        ctl.area ?? escritura?.inmuebles?.[0]?.area,
        ctl.area ? 'ctl' : 'escritura'
      ),
      areaConstruida: tracked(escritura?.inmuebles?.[0]?.area, 'escritura'),
      coeficiente: tracked(
        ctl.coeficiente ?? escritura?.inmuebles?.[0]?.coeficiente,
        ctl.coeficiente ? 'ctl' : 'escritura'
      ),
      linderos: manual(), // linderos are usually too long for API extraction, manual
      esPropiedadHorizontal,
      tipo: tracked(escritura?.inmuebles?.[0]?.tipo ?? 'Apartamento', 'escritura'),
    })
  }

  // Additional inmuebles from escritura (e.g. garaje)
  if (escritura?.inmuebles && escritura.inmuebles.length > 1) {
    for (let i = 1; i < escritura.inmuebles.length; i++) {
      const inm = escritura.inmuebles[i]
      const matchingPredial = prediales.find(
        (p) => normalizeMatricula(p.predio.matricula ?? '') === normalizeMatricula(inm.matricula)
      )

      inmuebles.push({
        matriculaInmobiliaria: tracked(inm.matricula, 'escritura'),
        matriculaBase: manual(),
        chip: tracked(matchingPredial?.predio?.chip, 'predial'),
        cedulaCatastral: tracked(inm.cedula_catastral ?? matchingPredial?.predio?.cedula_catastral, 'escritura'),
        direccion: tracked(inm.direccion, 'escritura'),
        circuloRegistral: manual(),
        nombreConjunto: manual(),
        areaPrivada: tracked(inm.area, 'escritura'),
        areaConstruida: manual(),
        coeficiente: tracked(inm.coeficiente, 'escritura'),
        linderos: manual(),
        esPropiedadHorizontal,
        tipo: tracked(inm.tipo ?? 'Garaje', 'escritura'),
      })
    }
  }

  // If no CTL but we have escritura inmuebles
  if (!ctl && escritura?.inmuebles) {
    escritura.inmuebles.forEach((inm) => {
      inmuebles.push({
        matriculaInmobiliaria: tracked(inm.matricula, 'escritura'),
        matriculaBase: manual(),
        chip: manual(),
        cedulaCatastral: tracked(inm.cedula_catastral, 'escritura'),
        direccion: tracked(inm.direccion, 'escritura'),
        circuloRegistral: manual(),
        nombreConjunto: manual(),
        areaPrivada: tracked(inm.area, 'escritura'),
        areaConstruida: manual(),
        coeficiente: tracked(inm.coeficiente, 'escritura'),
        linderos: manual(),
        esPropiedadHorizontal,
        tipo: tracked(inm.tipo, 'escritura'),
      })
    })
  }

  // -----------------------------------------------------------------------
  //  Map Tradición
  // -----------------------------------------------------------------------

  const tradicion: TradicionForm = {
    propietarioActual: tracked(ctl?.propietario_actual?.nombre, 'ctl'),
    propietarioCedula: tracked(ctl?.propietario_actual?.cedula, 'ctl'),
    tipoAdquisicion: tracked(ctl?.propietario_actual?.tipo_adquisicion, 'ctl'),
    desdeAnotacion: tracked(ctl?.propietario_actual?.desde_anotacion, 'ctl'),

    ultimaEscrituraNumero: tracked(ctl?.ultima_escritura?.numero, 'ctl'),
    ultimaEscrituraFecha: tracked(ctl?.ultima_escritura?.fecha, 'ctl'),
    ultimaEscrituraNotaria: tracked(ctl?.ultima_escritura?.notaria, 'ctl'),

    tieneGravamenes: ctl?.gravamenes_activos?.tiene ?? false,
    gravamenesDetalle: tracked(ctl?.gravamenes_activos?.detalle, 'ctl'),

    tradicionItems: (ctl?.tradicion ?? []).map((t) => ({
      anotacion: t.anotacion,
      tipo: t.tipo,
      de: typeof t.de === 'string' ? t.de : JSON.stringify(t.de),
      a: t.a,
      fecha: t.fecha,
    })),
  }

  // -----------------------------------------------------------------------
  //  Map Sucesión
  // -----------------------------------------------------------------------

  const sucesion: SucesionForm = {
    haySucesion: !!sucesionData,
    escrituraNumero: tracked(sucesionData?.escritura?.numero, 'sucesion'),
    escrituraFecha: tracked(sucesionData?.escritura?.fecha, 'sucesion'),
    escrituraNotaria: tracked(sucesionData?.escritura?.notaria, 'sucesion'),

    causanteNombre: tracked(sucesionData?.causante?.nombre, 'sucesion'),
    causanteCedula: tracked(sucesionData?.causante?.cedula, 'sucesion'),
    causanteFechaFallecimiento: tracked(sucesionData?.causante?.fecha_fallecimiento, 'sucesion'),

    conyugeNombre: tracked(sucesionData?.conyuge_superstite?.nombre, 'sucesion'),
    conyugeCedula: tracked(sucesionData?.conyuge_superstite?.cedula, 'sucesion'),

    herederos: (sucesionData?.herederos_originales ?? []).map((h) => ({
      nombre: h.nombre,
      parentesco: h.parentesco ?? '',
    })),

    huboCesion: sucesionData?.cesion_derechos?.hubo_cesion ?? false,
    cesionarioFinal: tracked(sucesionData?.cesion_derechos?.cesionario_final, 'sucesion'),
    escrituraCesion: tracked(sucesionData?.cesion_derechos?.escritura_cesion, 'sucesion'),

    adjudicatarioNombre: tracked(sucesionData?.adjudicatario_final?.nombre, 'sucesion'),
    adjudicatarioCedula: tracked(sucesionData?.adjudicatario_final?.cedula, 'sucesion'),
    adjudicatarioPorcentaje: tracked(sucesionData?.adjudicatario_final?.porcentaje, 'sucesion'),

    inmueblesAdjudicados: (sucesionData?.inmuebles_adjudicados ?? []).map((i) => ({
      tipo: i.tipo ?? '',
      matricula: i.matricula,
      direccion: i.direccion ?? '',
      avaluo: i.avaluo ?? '',
    })),
  }

  // -----------------------------------------------------------------------
  //  Map Financiero
  // -----------------------------------------------------------------------

  const predialPrincipal = prediales[0]
  const estadoPrincipal = estadosCuenta[0]
  const valorizacionPrincipal = valorizaciones[0]

  const financiero: FinancieroForm = {
    precioTotal: tracked(escritura?.precio?.total, 'escritura'),
    precioLetras: tracked(escritura?.precio?.letras, 'escritura'),

    predialAutoavaluo: tracked(predialPrincipal?.valores?.autoavaluo, 'predial'),
    predialValorPagado: tracked(predialPrincipal?.valores?.valor_pagado, 'predial'),
    predialVigencia: tracked(predialPrincipal?.vigencia?.año, 'predial'),
    predialFechaPago: tracked(predialPrincipal?.vigencia?.fecha_pago, 'predial'),

    predialAlDia: estadoPrincipal?.estado?.al_dia ?? null,
    predialDeuda: tracked(estadoPrincipal?.estado?.saldo_deuda, 'estado_cuenta'),

    valorizacionTieneDeuda: valorizacionPrincipal?.valorizacion?.tiene_deuda ?? null,
    valorizacionValorDeuda: tracked(valorizacionPrincipal?.valorizacion?.valor_deuda, 'valorizacion'),
    valorizacionVencimiento: tracked(valorizacionPrincipal?.certificado?.fecha_vencimiento, 'valorizacion'),
  }

  // -----------------------------------------------------------------------
  //  Map Hipoteca
  // -----------------------------------------------------------------------

  const hipoteca: HipotecaForm = {
    tieneHipoteca: tipoEscritura === 'compraventa_hipoteca',

    bancoNombre: tracked(
      cartaCredito?.banco?.nombre ?? poderBancario?.banco?.nombre,
      cartaCredito ? 'carta_credito' : 'poder_bancario'
    ),
    bancoNit: tracked(poderBancario?.banco?.nit, 'poder_bancario'),

    montoAprobado: tracked(cartaCredito?.credito?.monto_aprobado, 'carta_credito'),
    montoLetras: tracked(cartaCredito?.credito?.monto_letras, 'carta_credito'),
    plazoMeses: tracked(cartaCredito?.credito?.plazo_meses, 'carta_credito'),
    numeroCuotas: tracked(cartaCredito?.credito?.numero_cuotas, 'carta_credito'),
    sistemaPago: tracked(cartaCredito?.credito?.sistema_pago, 'carta_credito'),
    tasaInteres: tracked(cartaCredito?.credito?.tasa_interes, 'carta_credito'),

    poderVigente: poderBancario?.estado?.vigente ?? null,
    poderdanteNombre: tracked(poderBancario?.poderdante?.nombre, 'poder_bancario'),
    poderdanteCedula: tracked(poderBancario?.poderdante?.cedula, 'poder_bancario'),
    apoderadoNombre: tracked(poderBancario?.apoderado?.nombre, 'poder_bancario'),
    apoderadoCedula: tracked(poderBancario?.apoderado?.cedula, 'poder_bancario'),
    escrituraPoderNumero: tracked(poderBancario?.escritura_poder?.numero, 'poder_bancario'),
    escrituraPoderFecha: tracked(poderBancario?.escritura_poder?.fecha, 'poder_bancario'),
    escrituraPoderNotaria: tracked(poderBancario?.escritura_poder?.notaria, 'poder_bancario'),

    inmuebleDireccionCarta: tracked(cartaCredito?.inmueble?.direccion, 'carta_credito'),
  }

  // -----------------------------------------------------------------------
  //  Cross-reference warnings
  // -----------------------------------------------------------------------

  // Name mismatch between CTL and cédula
  if (ctl && vendedores.length > 0) {
    const ctlName = ctl.propietario_actual.nombre.toUpperCase()
    const cedulaName = `${vendedores[0].apellidos.value} ${vendedores[0].nombres.value}`.toUpperCase()
    if (ctlName && cedulaName && !nameContains(ctlName, cedulaName)) {
      warnings.push(
        `⚠️ Nombre en CTL ("${ctl.propietario_actual.nombre}") no coincide exactamente con cédula ("${vendedores[0].nombres.value} ${vendedores[0].apellidos.value}"). Verificar ortografía.`
      )
    }
  }

  // Matrícula format mismatch
  if (ctl && prediales.length > 0) {
    const ctlMat = ctl.matricula_inmobiliaria
    const predialMat = prediales[0].predio.matricula
    if (predialMat && normalizeMatricula(ctlMat) !== normalizeMatricula(predialMat)) {
      warnings.push(
        `⚠️ Matrícula en CTL ("${ctlMat}") vs Predial ("${predialMat}"). Formatos diferentes pero pueden ser el mismo predio.`
      )
    }
  }

  // Predial not up to date
  if (estadoPrincipal && !estadoPrincipal.estado.al_dia) {
    warnings.push('⚠️ Estado de cuenta indica que el predio NO está al día con obligaciones tributarias.')
  }

  // Valorización con deuda
  if (valorizacionPrincipal?.valorizacion?.tiene_deuda) {
    warnings.push('⚠️ El predio presenta deudas por concepto de valorización.')
  }

  // Gravámenes activos
  if (ctl?.gravamenes_activos?.tiene) {
    warnings.push(`⚠️ El CTL indica gravámenes activos: ${ctl.gravamenes_activos.detalle}`)
  }

  // Poder no vigente
  if (poderBancario && !poderBancario.estado.vigente) {
    warnings.push('⚠️ El poder bancario NO está vigente. Verificar con el banco.')
  }

  return {
    vendedores,
    compradores,
    inmuebles,
    tradicion,
    sucesion,
    financiero,
    hipoteca,
    warnings,
  }
}

// ---------------------------------------------------------------------------
//  Helpers
// ---------------------------------------------------------------------------

function emptyPersonaFrom(
  fullName: string,
  rol: 'vendedor' | 'comprador',
  source: DocumentType
): PersonaForm {
  // Try to split "NOMBRES APELLIDOS" — best effort
  const parts = fullName.trim().split(/\s+/)
  const mid = Math.ceil(parts.length / 2)

  return {
    nombres: tracked(parts.slice(0, mid).join(' '), source),
    apellidos: tracked(parts.slice(mid).join(' '), source),
    numeroCedula: manual(),
    fechaNacimiento: manual(),
    lugarNacimiento: manual(),
    fechaExpedicion: manual(),
    lugarExpedicion: manual(),
    sexo: manual(),
    rh: manual(),
    estadoCivil: manual(),
    direccionResidencia: manual(),
    telefono: manual(),
    email: manual(),
    rol,
  }
}

/** Normalize matrícula for comparison: remove leading zeros, dashes, spaces */
function normalizeMatricula(m: string): string {
  return m.replace(/[-\s]/g, '').replace(/^0+/, '').toUpperCase()
}

/** Fuzzy name comparison: checks if names share enough tokens */
function nameContains(a: string, b: string): boolean {
  const tokensA = new Set(a.split(/\s+/).filter((t) => t.length > 2))
  const tokensB = b.split(/\s+/).filter((t) => t.length > 2)
  const matches = tokensB.filter((t) => tokensA.has(t)).length
  return matches >= Math.min(2, tokensB.length)
}
