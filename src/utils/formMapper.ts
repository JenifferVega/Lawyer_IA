// =============================================================================
//  formMapper.ts — Maps extracted API data → form state for notarial template
//
//  FIELD SOURCE LEGEND:
//    🟢 AUTO    = Extracted from documents automatically
//    🟡 ENRICHED = Auto-filled from extraction but needs human review
//    🔴 MANUAL  = Must be filled by the user (not in any document)
//
//  Designed to fill: "Formato Venta-Hipoteca" notarial template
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
//  Tracked Field
// ---------------------------------------------------------------------------

export interface FieldSource {
  value: string
  source: DocumentType
  confidence?: number
}

export interface TrackedField {
  value: string
  source: DocumentType | 'manual'
  alternatives?: FieldSource[]
}

function tracked(value: string | null | undefined, source: DocumentType): TrackedField {
  return { value: value ?? '', source }
}

function manual(value = ''): TrackedField {
  return { value, source: 'manual' }
}

// ---------------------------------------------------------------------------
//  PersonaForm — vendedor or comprador
// ---------------------------------------------------------------------------
//  🟢 AUTO:    nombres, apellidos, numeroCedula, fechaNacimiento, lugarNacimiento,
//              fechaExpedicion, lugarExpedicion, sexo, rh (from cédula)
//  🟡 ENRICHED: estadoCivil (from escritura, needs legal text review)
//  🔴 MANUAL:  domicilio, telefono, email, actividadEconomica, pep, aceptaNotificaciones

export interface PersonaForm {
  // 🟢 AUTO — from cédula
  nombres: TrackedField
  apellidos: TrackedField
  numeroCedula: TrackedField
  fechaNacimiento: TrackedField
  lugarNacimiento: TrackedField
  fechaExpedicion: TrackedField
  lugarExpedicion: TrackedField
  sexo: TrackedField
  rh: TrackedField

  // 🟡 ENRICHED — from escritura (select value, but template needs full legal text)
  estadoCivil: TrackedField
  estadoCivilTextoLegal: TrackedField // e.g. "casado(a) con sociedad conyugal vigente"

  // 🔴 MANUAL — not in any document
  domicilio: TrackedField             // required by template pages 2, 6
  telefono: TrackedField              // required by template page 31-32
  email: TrackedField                 // required by template page 31-32
  actividadEconomica: TrackedField    // required by template page 31-32
  pep: boolean | null                 // Persona Expuesta Políticamente (page 31-32)
  aceptaNotificaciones: boolean | null // Acepta notificaciones electrónicas (page 31-32)

  rol: 'vendedor' | 'comprador'
}

// ---------------------------------------------------------------------------
//  InmuebleForm
// ---------------------------------------------------------------------------
//  🟢 AUTO:    matricula, chip, cedulaCatastral, direccion, areaPrivada, coeficiente,
//              linderos, conjunto, circuloRegistral (from escritura + CTL + predial)
//  🟡 ENRICHED: escrituraPH* (from CTL escrituras_clave, needs confirmation)
//  🔴 MANUAL:  linderosGenerales (if different from linderos especiales)

export interface InmuebleForm {
  // 🟢 AUTO — from escritura + CTL + predial cross-reference
  tipo: TrackedField
  matriculaInmobiliaria: TrackedField
  matriculaBase: TrackedField
  chip: TrackedField
  cedulaCatastral: TrackedField
  direccion: TrackedField
  direccionCatastral: TrackedField
  circuloRegistral: TrackedField
  nombreConjunto: TrackedField
  areaPrivada: TrackedField
  areaTotal: TrackedField
  coeficiente: TrackedField
  linderos: TrackedField              // "Linderos especiales" in template

  // 🟡 ENRICHED — from CTL escrituras_clave (PH constitution deed)
  escrituraPHNumero: TrackedField     // template page 3: PH constitution
  escrituraPHFecha: TrackedField
  escrituraPHNotaria: TrackedField

  // 🔴 MANUAL
  linderosGenerales: TrackedField     // template page 3: separate from especiales
  areaConstruida: TrackedField        // not always in extraction

  esPropiedadHorizontal: boolean
}

// ---------------------------------------------------------------------------
//  TradicionForm — from CTL
// ---------------------------------------------------------------------------
//  🟢 AUTO: all fields from CTL

export interface TradicionForm {
  propietarioActual: TrackedField
  propietarioCedula: TrackedField
  tipoAdquisicion: TrackedField
  desdeAnotacion: TrackedField
  ultimaEscrituraNumero: TrackedField
  ultimaEscrituraFecha: TrackedField
  ultimaEscrituraNotaria: TrackedField
  tieneGravamenes: boolean
  gravamenesDetalle: TrackedField

  tradicionItems: Array<{
    anotacion: string
    tipo: string
    de: string
    a: string
    fecha: string
  }>

  escriturasClave: Array<{
    concepto: string
    numero: string
    fecha: string
    notaria: string
  }>
}

// ---------------------------------------------------------------------------
//  DatosJuridicosForm — from escritura
// ---------------------------------------------------------------------------
//  🟢 AUTO: all fields from escritura

export interface DatosJuridicosForm {
  afectacionViviendaFamiliar: TrackedField  // SI/NO — template page 1
  foliosRegistrados: string[]
  escrituraAdquisicionAnteriorNumero: TrackedField  // template page 3
  escrituraAdquisicionAnteriorFecha: TrackedField
  escrituraAdquisicionAnteriorNotaria: TrackedField
}

// ---------------------------------------------------------------------------
//  SucesionForm — from sucesion document
// ---------------------------------------------------------------------------
//  🟢 AUTO: all fields from sucesion extraction

export interface SucesionForm {
  haySucesion: boolean

  escrituraNumero: TrackedField
  escrituraFecha: TrackedField
  escrituraNotaria: TrackedField

  causanteNombre: TrackedField
  causanteCedula: TrackedField
  causanteFechaFallecimiento: TrackedField
  causanteLugarFallecimiento: TrackedField

  conyugeNombre: TrackedField
  conyugeCedula: TrackedField
  conyugeFechaMatrimonio: TrackedField

  herederos: Array<{
    nombre: string
    cedula: string
    parentesco: string
  }>

  huboCesion: boolean
  cesionarioFinal: TrackedField
  cesionCedentes: TrackedField
  escrituraCesion: TrackedField
  tipoCesion: TrackedField

  adjudicatarioNombre: TrackedField
  adjudicatarioCedula: TrackedField
  adjudicatarioTipoActo: TrackedField

  apoderadoNombre: TrackedField
  apoderadoCedula: TrackedField
  apoderadoTarjeta: TrackedField

  contactoCorreo: TrackedField
  contactoTelefono: TrackedField

  activoBrutoInventariado: TrackedField
  avaluo2025: TrackedField

  inmueblesAdjudicados: Array<{
    tipo: string
    descripcion: string
    matricula: string
    direccion: string
    chip: string
    cedulaCatastral: string
    coeficiente: string
    areaPrivada: string
    avaluo: string
  }>
}

// ---------------------------------------------------------------------------
//  FinancieroForm
// ---------------------------------------------------------------------------
//  🟢 AUTO:    precioTotal, precioLetras, predial*, valorización*, estado cuenta
//  🟡 ENRICHED: formaPago, precioDesglose (from escritura, may need splitting)
//  🔴 MANUAL:  cuotaInicial, montoFinanciado (template page 4 payment split)

export interface FinancieroForm {
  // 🟢 AUTO — from escritura
  precioTotal: TrackedField
  precioLetras: TrackedField

  // 🟡 ENRICHED — from escritura (auto but may need review)
  formaPago: TrackedField
  precioDesglose: Array<{ concepto: string; valor: string }> // apartamento/parqueadero

  // 🔴 MANUAL — template page 4 requires cash vs credit split
  cuotaInicial: TrackedField          // "a) La suma de... que ha entregado"
  montoFinanciado: TrackedField       // "b) El saldo... con producto de préstamo"

  // 🟢 AUTO — from predial
  predialAutoavaluo: TrackedField
  predialImpuesto: TrackedField
  predialValorPagado: TrackedField
  predialDescuentos: TrackedField
  predialVigencia: TrackedField
  predialFechaPago: TrackedField

  // 🟢 AUTO — from estado de cuenta
  predialAlDia: boolean | null
  predialDeuda: TrackedField

  // 🟢 AUTO — from valorización
  valorizacionTieneDeuda: boolean | null
  valorizacionValorDeuda: TrackedField
  valorizacionVencimiento: TrackedField
  valorizacionAcuerdo: TrackedField
  valorizacionCertificadoNumero: TrackedField
}

// ---------------------------------------------------------------------------
//  HipotecaForm
// ---------------------------------------------------------------------------
//  🟢 AUTO:    banco*, crédito*, poder*, firmante, hipoteca existente
//  🔴 MANUAL:  (none — all from carta crédito + poder bancario)

export interface HipotecaForm {
  tieneHipoteca: boolean

  // 🟢 AUTO — from carta crédito + poder bancario
  bancoNombre: TrackedField
  bancoNit: TrackedField

  // 🟢 AUTO — from carta crédito
  montoAprobado: TrackedField
  montoLetras: TrackedField
  plazoMeses: TrackedField
  numeroCuotas: TrackedField
  sistemaPago: TrackedField
  tasaInteres: TrackedField
  cartaFecha: TrackedField
  firmante: TrackedField
  firmanteCargo: TrackedField

  // 🟢 AUTO — from escritura (previous mortgage)
  hipotecaExistenteBanco: TrackedField
  hipotecaExistenteEstado: TrackedField

  // 🟢 AUTO — from poder bancario
  poderVigente: boolean | null
  poderRevocado: boolean | null
  poderObservaciones: TrackedField
  poderdanteNombre: TrackedField
  poderdanteCedula: TrackedField
  poderdanteCargo: TrackedField
  apoderadoNombre: TrackedField
  apoderadoCedula: TrackedField
  apoderadoLugarExpedicion: TrackedField
  escrituraPoderNumero: TrackedField
  escrituraPoderFecha: TrackedField
  escrituraPoderNotaria: TrackedField
  certificacionNumero: TrackedField
  certificacionFecha: TrackedField

  // 🟢 AUTO — from carta crédito
  inmuebleDireccionCarta: TrackedField
  inmuebleConjuntoCarta: TrackedField
}

// ---------------------------------------------------------------------------
//  FormularioCompleto
// ---------------------------------------------------------------------------

export interface FormularioCompleto {
  vendedores: PersonaForm[]
  compradores: PersonaForm[]
  inmuebles: InmuebleForm[]
  tradicion: TradicionForm
  datosJuridicos: DatosJuridicosForm
  sucesion: SucesionForm
  financiero: FinancieroForm
  hipoteca: HipotecaForm
  warnings: string[]
}

// ---------------------------------------------------------------------------
//  Mapper
// ---------------------------------------------------------------------------

export function mapExtractedToForm(
  extractedFiles: ExtractedFile[],
  tipoEscritura: 'compraventa_simple' | 'compraventa_hipoteca',
  esPropiedadHorizontal: boolean
): FormularioCompleto {
  const warnings: string[] = []

  function getFields<T>(docType: DocumentType, guard: (f: unknown) => f is T): T | null {
    const found = extractedFiles.find((ef) => ef.success && ef.docType === docType)
    if (!found) return null
    if (guard(found.fields)) return found.fields
    console.warn(`[formMapper] Type guard failed for ${docType}, using raw fields`)
    return found.fields as T
  }

  function getAllFields<T>(docType: DocumentType, guard: (f: unknown) => f is T): T[] {
    return extractedFiles
      .filter((ef) => ef.success && ef.docType === docType)
      .map((ef) => (guard(ef.fields) ? ef.fields : ef.fields as T))
  }

  const ctl = getFields<CTLFields>('ctl', isCTLFields)
  const cedulas = getAllFields<CedulaFields>('cedula', isCedulaFields)
  const escritura = getFields<EscrituraFields>('escritura', isEscrituraFields)
  const sucesionData = getFields<SucesionFields>('sucesion', isSucesionFields)
  const cartaCredito = getFields<CartaCreditoFields>('carta_credito', isCartaCreditoFields)
  const poderBancario = getFields<PoderBancarioFields>('poder_bancario', isPoderBancarioFields)
  const prediales = getAllFields<PredialFields>('predial', isPredialFields)
  const estadosCuenta = getAllFields<EstadoCuentaFields>('estado_cuenta', isEstadoCuentaFields)
  const valorizaciones = getAllFields<ValorizacionFields>('valorizacion', isValorizacionFields)

  extractedFiles.forEach((ef) => {
    ef.warnings.forEach((w) => warnings.push(`[${ef.filename}] ${w}`))
  })

  // ── Personas ───────────────────────────────────────────────────────────

  const vendedores: PersonaForm[] = []
  const compradores: PersonaForm[] = []

  const vendedorName = ctl?.propietario_actual?.nombre
    ?? escritura?.vendedor?.nombre ?? escritura?.vendedores?.[0]?.nombre ?? ''
  const compradorName = escritura?.comprador?.nombre
    ?? cartaCredito?.beneficiario?.nombre ?? ''

  const escVendedorEC = escritura?.vendedor?.estado_civil ?? escritura?.vendedores?.[0]?.estado_civil
  const escCompradorEC = escritura?.comprador?.estado_civil

  function buildPersona(cedula: CedulaFields, rol: 'vendedor' | 'comprador', estadoCivilRaw?: string | null): PersonaForm {
    const ecNorm = estadoCivilRaw ? normalizeEstadoCivil(estadoCivilRaw) : ''
    return {
      // 🟢 AUTO
      nombres: tracked(cedula.nombres, 'cedula'),
      apellidos: tracked(cedula.apellidos, 'cedula'),
      numeroCedula: tracked(cedula.numero_cedula, 'cedula'),
      fechaNacimiento: tracked(cedula.fecha_nacimiento, 'cedula'),
      lugarNacimiento: tracked(cedula.lugar_nacimiento, 'cedula'),
      fechaExpedicion: tracked(cedula.fecha_expedicion, 'cedula'),
      lugarExpedicion: tracked(cedula.lugar_expedicion, 'cedula'),
      sexo: tracked(cedula.sexo, 'cedula'),
      rh: tracked(cedula.rh, 'cedula'),
      // 🟡 ENRICHED
      estadoCivil: estadoCivilRaw ? tracked(ecNorm, 'escritura') : manual(),
      estadoCivilTextoLegal: estadoCivilRaw ? tracked(estadoCivilRaw, 'escritura') : manual(),
      // 🔴 MANUAL
      domicilio: manual(),
      telefono: manual(),
      email: manual(),
      actividadEconomica: manual(),
      pep: null,
      aceptaNotificaciones: null,
      rol,
    }
  }

  cedulas.forEach((cedula) => {
    const fullName = `${cedula.nombres} ${cedula.apellidos}`.toUpperCase()
    const nameNorm = fullName.replace(/\s+/g, ' ').trim()
    const compNorm = compradorName.replace(/\s+/g, ' ').trim().toUpperCase()

    if (compNorm && nameContains(nameNorm, compNorm)) {
      const p = buildPersona(cedula, 'comprador', escCompradorEC)
      if (cartaCredito?.beneficiario)
        p.nombres.alternatives = [{ value: cartaCredito.beneficiario.nombre, source: 'carta_credito' }]
      compradores.push(p)
    } else {
      const p = buildPersona(cedula, 'vendedor', escVendedorEC)
      if (ctl?.propietario_actual)
        p.nombres.alternatives = [{ value: ctl.propietario_actual.nombre, source: 'ctl' }]
      vendedores.push(p)
    }
  })

  if (vendedores.length === 0 && vendedorName) {
    const p = emptyPersonaFrom(vendedorName, 'vendedor', ctl ? 'ctl' : 'escritura')
    if (escVendedorEC) { p.estadoCivil = tracked(normalizeEstadoCivil(escVendedorEC), 'escritura'); p.estadoCivilTextoLegal = tracked(escVendedorEC, 'escritura') }
    if (ctl?.propietario_actual?.cedula) p.numeroCedula = tracked(ctl.propietario_actual.cedula, 'ctl')
    else if (escritura?.vendedor?.cedula) p.numeroCedula = tracked(escritura.vendedor.cedula, 'escritura')
    if (escritura?.vendedor?.lugar_expedicion) p.lugarExpedicion = tracked(escritura.vendedor.lugar_expedicion, 'escritura')
    vendedores.push(p)
  }
  if (compradores.length === 0 && compradorName) {
    const p = emptyPersonaFrom(compradorName, 'comprador', cartaCredito ? 'carta_credito' : 'escritura')
    if (escCompradorEC) { p.estadoCivil = tracked(normalizeEstadoCivil(escCompradorEC), 'escritura'); p.estadoCivilTextoLegal = tracked(escCompradorEC, 'escritura') }
    if (escritura?.comprador?.cedula) p.numeroCedula = tracked(escritura.comprador.cedula, 'escritura')
    if (escritura?.comprador?.lugar_expedicion) p.lugarExpedicion = tracked(escritura.comprador.lugar_expedicion, 'escritura')
    compradores.push(p)
  }

  // ── Inmuebles ──────────────────────────────────────────────────────────

  const inmuebles: InmuebleForm[] = []

  // Find PH constitution deed from CTL escrituras_clave
  const phEscritura = ctl?.escrituras_clave?.find(
    (e) => e.concepto?.toLowerCase().includes('propiedad horizontal') ||
           e.concepto?.toLowerCase().includes('constitución')
  )

  if (escritura?.inmuebles && escritura.inmuebles.length > 0) {
    escritura.inmuebles.forEach((inm, idx) => {
      const matchPredial = prediales.find(
        (p) => normalizeMatricula(p.predio.matricula ?? '') === normalizeMatricula(inm.matricula)
      )
      let ctlChip: string | null = null
      let ctlCirculo: string | null = null

      if (ctl) {
        if (ctl.folio_apartamento?.matricula && normalizeMatricula(ctl.folio_apartamento.matricula) === normalizeMatricula(inm.matricula)) {
          ctlChip = ctl.folio_apartamento.chip; ctlCirculo = ctl.folio_apartamento.circulo_registral ?? null
        } else if (ctl.folio_parqueadero?.matricula && normalizeMatricula(ctl.folio_parqueadero.matricula) === normalizeMatricula(inm.matricula)) {
          ctlChip = ctl.folio_parqueadero.chip; ctlCirculo = ctl.folio_parqueadero.circulo_registral ?? null
        }
      }

      inmuebles.push({
        // 🟢 AUTO
        tipo: tracked(inm.tipo ?? (idx === 0 ? 'Apartamento' : 'Parqueadero'), 'escritura'),
        matriculaInmobiliaria: tracked(inm.matricula, 'escritura'),
        matriculaBase: tracked(ctl?.folio_base_conjunto, 'ctl'),
        chip: tracked(ctlChip ?? matchPredial?.predio?.chip, ctlChip ? 'ctl' : 'predial'),
        cedulaCatastral: tracked(inm.cedula_catastral ?? matchPredial?.predio?.cedula_catastral, inm.cedula_catastral ? 'escritura' : 'predial'),
        direccion: tracked(inm.direccion, 'escritura'),
        direccionCatastral: tracked(matchPredial?.predio?.direccion ?? ctl?.inmueble?.direccion_catastral, matchPredial ? 'predial' : 'ctl'),
        circuloRegistral: tracked(ctlCirculo, 'ctl'),
        nombreConjunto: tracked(inm.conjunto ?? ctl?.inmueble?.conjunto, inm.conjunto ? 'escritura' : 'ctl'),
        areaPrivada: tracked(inm.area_privada, 'escritura'),
        areaTotal: manual(),
        coeficiente: tracked(inm.coeficiente, 'escritura'),
        linderos: tracked(inm.linderos, 'escritura'),
        // 🟡 ENRICHED
        escrituraPHNumero: tracked(phEscritura?.numero, 'ctl'),
        escrituraPHFecha: tracked(phEscritura?.fecha, 'ctl'),
        escrituraPHNotaria: tracked(phEscritura?.notaria, 'ctl'),
        // 🔴 MANUAL
        linderosGenerales: manual(),
        areaConstruida: manual(),
        esPropiedadHorizontal,
      })
    })
  } else if (ctl) {
    const fa = ctl.folio_apartamento
    if (fa) {
      inmuebles.push({
        tipo: tracked('Apartamento', 'ctl'),
        matriculaInmobiliaria: tracked(fa.matricula, 'ctl'), matriculaBase: tracked(ctl.folio_base_conjunto, 'ctl'),
        chip: tracked(fa.chip, 'ctl'), cedulaCatastral: tracked(fa.cedula_catastral, 'ctl'),
        direccion: tracked(ctl.inmueble?.direccion, 'ctl'), direccionCatastral: tracked(ctl.inmueble?.direccion_catastral, 'ctl'),
        circuloRegistral: tracked(fa.circulo_registral, 'ctl'), nombreConjunto: tracked(ctl.inmueble?.conjunto, 'ctl'),
        areaPrivada: tracked(ctl.inmueble?.area_apartamento, 'ctl'), areaTotal: manual(),
        coeficiente: tracked(ctl.inmueble?.coeficiente_apartamento, 'ctl'), linderos: manual(),
        escrituraPHNumero: tracked(phEscritura?.numero, 'ctl'), escrituraPHFecha: tracked(phEscritura?.fecha, 'ctl'),
        escrituraPHNotaria: tracked(phEscritura?.notaria, 'ctl'),
        linderosGenerales: manual(), areaConstruida: manual(), esPropiedadHorizontal,
      })
    }
    const fp = ctl.folio_parqueadero
    if (fp && fp.matricula && !fp.matricula.includes('No identificado')) {
      inmuebles.push({
        tipo: tracked('Parqueadero', 'ctl'),
        matriculaInmobiliaria: tracked(fp.matricula, 'ctl'), matriculaBase: manual(),
        chip: tracked(fp.chip, 'ctl'), cedulaCatastral: tracked(fp.cedula_catastral, 'ctl'),
        direccion: tracked(ctl.inmueble?.direccion, 'ctl'), direccionCatastral: tracked(ctl.inmueble?.direccion_catastral, 'ctl'),
        circuloRegistral: tracked(fp.circulo_registral, 'ctl'), nombreConjunto: tracked(ctl.inmueble?.conjunto, 'ctl'),
        areaPrivada: tracked(ctl.inmueble?.area_parqueadero, 'ctl'), areaTotal: manual(),
        coeficiente: tracked(ctl.inmueble?.coeficiente_parqueadero, 'ctl'), linderos: manual(),
        escrituraPHNumero: tracked(phEscritura?.numero, 'ctl'), escrituraPHFecha: tracked(phEscritura?.fecha, 'ctl'),
        escrituraPHNotaria: tracked(phEscritura?.notaria, 'ctl'),
        linderosGenerales: manual(), areaConstruida: manual(), esPropiedadHorizontal,
      })
    }
  }

  // ── Tradición ──────────────────────────────────────────────────────────

  const lastEsc = ctl?.escrituras_clave?.length ? ctl.escrituras_clave[ctl.escrituras_clave.length - 1] : null

  const tradicion: TradicionForm = {
    propietarioActual: tracked(ctl?.propietario_actual?.nombre, 'ctl'),
    propietarioCedula: tracked(ctl?.propietario_actual?.cedula, 'ctl'),
    tipoAdquisicion: tracked(ctl?.propietario_actual?.tipo_adquisicion, 'ctl'),
    desdeAnotacion: tracked(ctl?.propietario_actual?.desde_anotacion, 'ctl'),
    ultimaEscrituraNumero: tracked(lastEsc?.numero, 'ctl'),
    ultimaEscrituraFecha: tracked(lastEsc?.fecha, 'ctl'),
    ultimaEscrituraNotaria: tracked(lastEsc?.notaria, 'ctl'),
    tieneGravamenes: ctl?.gravamenes_activos?.tiene ?? false,
    gravamenesDetalle: tracked(ctl?.gravamenes_activos?.detalle, 'ctl'),
    tradicionItems: (ctl?.tradicion ?? []).map((t) => ({
      anotacion: t.anotacion, tipo: t.tipo,
      de: typeof t.de === 'string' ? t.de : JSON.stringify(t.de),
      a: t.a, fecha: t.fecha,
    })),
    escriturasClave: (ctl?.escrituras_clave ?? []).map((e) => ({
      concepto: e.concepto, numero: e.numero, fecha: e.fecha, notaria: e.notaria,
    })),
  }

  // ── Datos Jurídicos ────────────────────────────────────────────────────

  const datosJuridicos: DatosJuridicosForm = {
    afectacionViviendaFamiliar: tracked(escritura?.datos_juridicos?.afectacion_vivienda_familiar, 'escritura'),
    foliosRegistrados: escritura?.datos_juridicos?.folios_registrados ?? [],
    escrituraAdquisicionAnteriorNumero: tracked(escritura?.datos_juridicos?.escritura_adquisicion_anterior?.numero, 'escritura'),
    escrituraAdquisicionAnteriorFecha: tracked(escritura?.datos_juridicos?.escritura_adquisicion_anterior?.fecha, 'escritura'),
    escrituraAdquisicionAnteriorNotaria: tracked(escritura?.datos_juridicos?.escritura_adquisicion_anterior?.notaria, 'escritura'),
  }

  // ── Sucesión ───────────────────────────────────────────────────────────

  const cesionEscStr = sucesionData?.cesion_derechos?.escritura_cesion
    ? typeof sucesionData.cesion_derechos.escritura_cesion === 'string'
      ? sucesionData.cesion_derechos.escritura_cesion
      : `EP ${sucesionData.cesion_derechos.escritura_cesion.numero} del ${sucesionData.cesion_derechos.escritura_cesion.fecha}, ${sucesionData.cesion_derechos.escritura_cesion.notaria}`
    : null

  const sucesion: SucesionForm = {
    haySucesion: !!sucesionData,
    escrituraNumero: tracked(sucesionData?.escritura?.numero, 'sucesion'),
    escrituraFecha: tracked(sucesionData?.escritura?.fecha, 'sucesion'),
    escrituraNotaria: tracked(sucesionData?.escritura?.notaria, 'sucesion'),
    causanteNombre: tracked(sucesionData?.causante?.nombre, 'sucesion'),
    causanteCedula: tracked(sucesionData?.causante?.cedula, 'sucesion'),
    causanteFechaFallecimiento: tracked(sucesionData?.causante?.fecha_fallecimiento, 'sucesion'),
    causanteLugarFallecimiento: tracked(sucesionData?.causante?.lugar_fallecimiento, 'sucesion'),
    conyugeNombre: tracked(sucesionData?.conyuge_superstite?.nombre, 'sucesion'),
    conyugeCedula: tracked(sucesionData?.conyuge_superstite?.cedula, 'sucesion'),
    conyugeFechaMatrimonio: tracked(sucesionData?.conyuge_superstite?.fecha_matrimonio, 'sucesion'),
    herederos: (sucesionData?.herederos_originales ?? []).map((h) => ({
      nombre: h.nombre, cedula: h.cedula ?? '', parentesco: h.parentesco ?? '',
    })),
    huboCesion: sucesionData?.cesion_derechos?.hubo_cesion ?? false,
    cesionarioFinal: tracked(sucesionData?.cesion_derechos?.cesionario_final, 'sucesion'),
    cesionCedentes: tracked(sucesionData?.cesion_derechos?.cedentes, 'sucesion'),
    escrituraCesion: tracked(cesionEscStr, 'sucesion'),
    tipoCesion: tracked(sucesionData?.cesion_derechos?.tipo_cesion, 'sucesion'),
    adjudicatarioNombre: tracked(sucesionData?.adjudicatario_final?.nombre, 'sucesion'),
    adjudicatarioCedula: tracked(sucesionData?.adjudicatario_final?.cedula, 'sucesion'),
    adjudicatarioTipoActo: tracked(sucesionData?.adjudicatario_final?.tipo_acto, 'sucesion'),
    apoderadoNombre: tracked(sucesionData?.apoderado?.nombre, 'sucesion'),
    apoderadoCedula: tracked(sucesionData?.apoderado?.cedula, 'sucesion'),
    apoderadoTarjeta: tracked(
      (sucesionData?.apoderado as unknown as Record<string, unknown> | undefined)?.tarjeta_profesional as string | undefined,
      'sucesion'
    ),
    contactoCorreo: tracked(sucesionData?.contacto_protocolizado?.correo, 'sucesion'),
    contactoTelefono: tracked(sucesionData?.contacto_protocolizado?.telefono, 'sucesion'),
    activoBrutoInventariado: tracked(sucesionData?.activo_bruto_inventariado, 'sucesion'),
    avaluo2025: tracked(sucesionData?.avaluo_2025, 'sucesion'),
    inmueblesAdjudicados: (sucesionData?.inmuebles_adjudicados ?? []).map((i) => ({
      tipo: i.tipo ?? '', descripcion: i.descripcion ?? '', matricula: i.matricula,
      direccion: i.direccion ?? '', chip: i.chip ?? '', cedulaCatastral: i.cedula_catastral ?? '',
      coeficiente: i.coeficiente ?? '', areaPrivada: i.area_privada ?? '', avaluo: i.avaluo ?? '',
    })),
  }

  // ── Financiero ─────────────────────────────────────────────────────────

  const predialPrincipal = prediales[0]
  const estadoPrincipal = estadosCuenta[0]
  const valorizacionPrincipal = valorizaciones[0]

  const precioDesglose: Array<{ concepto: string; valor: string }> = []
  if (escritura?.precio?.desglose) {
    Object.entries(escritura.precio.desglose).forEach(([c, v]) => precioDesglose.push({ concepto: c, valor: v }))
  }

  const financiero: FinancieroForm = {
    // 🟢 AUTO
    precioTotal: tracked(escritura?.precio?.total, 'escritura'),
    precioLetras: tracked(escritura?.precio?.letras, 'escritura'),
    // 🟡 ENRICHED
    formaPago: tracked(escritura?.precio?.forma_pago, 'escritura'),
    precioDesglose,
    // 🔴 MANUAL
    cuotaInicial: manual(),
    montoFinanciado: manual(),
    // 🟢 AUTO
    predialAutoavaluo: tracked(predialPrincipal?.valores?.autoavaluo, 'predial'),
    predialImpuesto: tracked(predialPrincipal?.valores?.impuesto, 'predial'),
    predialValorPagado: tracked(predialPrincipal?.valores?.valor_pagado, 'predial'),
    predialDescuentos: tracked(predialPrincipal?.valores?.descuentos, 'predial'),
    predialVigencia: tracked(predialPrincipal?.vigencia?.año, 'predial'),
    predialFechaPago: tracked(predialPrincipal?.vigencia?.fecha_pago, 'predial'),
    predialAlDia: estadoPrincipal?.estado?.al_dia ?? null,
    predialDeuda: tracked(estadoPrincipal?.estado?.saldo_deuda, 'estado_cuenta'),
    valorizacionTieneDeuda: valorizacionPrincipal?.valorizacion?.tiene_deuda ?? null,
    valorizacionValorDeuda: tracked(valorizacionPrincipal?.valorizacion?.valor_deuda, 'valorizacion'),
    valorizacionVencimiento: tracked(valorizacionPrincipal?.certificado?.fecha_vencimiento, 'valorizacion'),
    valorizacionAcuerdo: tracked(valorizacionPrincipal?.valorizacion?.acuerdo, 'valorizacion'),
    valorizacionCertificadoNumero: tracked(valorizacionPrincipal?.certificado?.numero, 'valorizacion'),
  }

  // ── Hipoteca ───────────────────────────────────────────────────────────

  const hipoteca: HipotecaForm = {
    tieneHipoteca: tipoEscritura === 'compraventa_hipoteca',
    bancoNombre: tracked(cartaCredito?.banco?.nombre ?? poderBancario?.banco?.nombre, cartaCredito ? 'carta_credito' : 'poder_bancario'),
    bancoNit: tracked(poderBancario?.banco?.nit, 'poder_bancario'),
    montoAprobado: tracked(cartaCredito?.credito?.monto_aprobado, 'carta_credito'),
    montoLetras: tracked(cartaCredito?.credito?.monto_letras, 'carta_credito'),
    plazoMeses: tracked(cartaCredito?.credito?.plazo_meses, 'carta_credito'),
    numeroCuotas: tracked(cartaCredito?.credito?.numero_cuotas, 'carta_credito'),
    sistemaPago: tracked(cartaCredito?.credito?.sistema_pago, 'carta_credito'),
    tasaInteres: tracked(cartaCredito?.credito?.tasa_interes, 'carta_credito'),
    cartaFecha: tracked(cartaCredito?.documento?.fecha, 'carta_credito'),
    firmante: tracked(cartaCredito?.firmante?.nombre, 'carta_credito'),
    firmanteCargo: tracked(cartaCredito?.firmante?.cargo, 'carta_credito'),
    hipotecaExistenteBanco: tracked(escritura?.hipoteca_existente?.banco, 'escritura'),
    hipotecaExistenteEstado: tracked(escritura?.hipoteca_existente?.estado, 'escritura'),
    poderVigente: poderBancario?.estado?.vigente ?? null,
    poderRevocado: poderBancario?.estado?.revocado ?? null,
    poderObservaciones: tracked(poderBancario?.estado?.observaciones, 'poder_bancario'),
    poderdanteNombre: tracked(poderBancario?.poderdante?.nombre, 'poder_bancario'),
    poderdanteCedula: tracked(poderBancario?.poderdante?.cedula, 'poder_bancario'),
    poderdanteCargo: tracked(poderBancario?.poderdante?.cargo, 'poder_bancario'),
    apoderadoNombre: tracked(poderBancario?.apoderado?.nombre, 'poder_bancario'),
    apoderadoCedula: tracked(poderBancario?.apoderado?.cedula, 'poder_bancario'),
    apoderadoLugarExpedicion: tracked(poderBancario?.apoderado?.lugar_expedicion, 'poder_bancario'),
    escrituraPoderNumero: tracked(poderBancario?.escritura_poder?.numero, 'poder_bancario'),
    escrituraPoderFecha: tracked(poderBancario?.escritura_poder?.fecha, 'poder_bancario'),
    escrituraPoderNotaria: tracked(poderBancario?.escritura_poder?.notaria, 'poder_bancario'),
    certificacionNumero: tracked(poderBancario?.certificacion?.numero, 'poder_bancario'),
    certificacionFecha: tracked(poderBancario?.certificacion?.fecha, 'poder_bancario'),
    inmuebleDireccionCarta: tracked(cartaCredito?.inmueble?.direccion, 'carta_credito'),
    inmuebleConjuntoCarta: tracked(cartaCredito?.inmueble?.nombre_conjunto, 'carta_credito'),
  }

  // ── Warnings ───────────────────────────────────────────────────────────

  if (ctl && vendedores.length > 0) {
    const ctlN = ctl.propietario_actual.nombre.toUpperCase()
    const cedN = `${vendedores[0].apellidos.value} ${vendedores[0].nombres.value}`.toUpperCase()
    if (ctlN && cedN && !nameContains(ctlN, cedN))
      warnings.push(`⚠️ Nombre en CTL ("${ctl.propietario_actual.nombre}") no coincide con cédula ("${vendedores[0].nombres.value} ${vendedores[0].apellidos.value}"). Verificar.`)
  }
  if (ctl?.folio_apartamento && prediales.length > 0) {
    const ctlM = ctl.folio_apartamento.matricula
    const predM = prediales[0].predio.matricula
    if (predM && normalizeMatricula(ctlM) !== normalizeMatricula(predM))
      warnings.push(`⚠️ Matrícula CTL ("${ctlM}") vs Predial ("${predM}"). Pueden ser el mismo predio con formato diferente.`)
  }
  if (estadoPrincipal && !estadoPrincipal.estado.al_dia)
    warnings.push('⚠️ Estado de cuenta: predio NO está al día.')
  if (valorizacionPrincipal?.valorizacion?.tiene_deuda)
    warnings.push('⚠️ Predio presenta deudas por valorización.')
  if (ctl?.gravamenes_activos?.tiene)
    warnings.push(`⚠️ CTL: gravámenes activos — ${ctl.gravamenes_activos.detalle}`)
  if (poderBancario && !poderBancario.estado.vigente)
    warnings.push('⚠️ Poder bancario NO vigente.')
  if (escritura?.hipoteca_existente?.tiene)
    warnings.push(`⚠️ Hipoteca existente: ${escritura.hipoteca_existente.banco ?? 'banco?'}. Estado: ${escritura.hipoteca_existente.estado ?? '?'}.`)

  // Manual fields reminder
  const manualReminders: string[] = []
  if (vendedores.some((v) => !v.domicilio.value)) manualReminders.push('domicilio vendedor(es)')
  if (compradores.some((c) => !c.domicilio.value)) manualReminders.push('domicilio comprador(es)')
  if (vendedores.some((v) => !v.telefono.value)) manualReminders.push('teléfono vendedor(es)')
  if (compradores.some((c) => !c.telefono.value)) manualReminders.push('teléfono comprador(es)')
  if (vendedores.some((v) => !v.actividadEconomica.value)) manualReminders.push('actividad económica')
  if (!financiero.cuotaInicial.value) manualReminders.push('cuota inicial vs monto financiado')
  if (manualReminders.length > 0)
    warnings.push(`📝 Campos manuales pendientes: ${manualReminders.join(', ')}`)

  return { vendedores, compradores, inmuebles, tradicion, datosJuridicos, sucesion, financiero, hipoteca, warnings }
}

// ---------------------------------------------------------------------------
//  Helpers
// ---------------------------------------------------------------------------

function emptyPersonaFrom(fullName: string, rol: 'vendedor' | 'comprador', source: DocumentType): PersonaForm {
  const parts = fullName.trim().split(/\s+/)
  const mid = Math.ceil(parts.length / 2)
  return {
    nombres: tracked(parts.slice(0, mid).join(' '), source),
    apellidos: tracked(parts.slice(mid).join(' '), source),
    numeroCedula: manual(), fechaNacimiento: manual(), lugarNacimiento: manual(),
    fechaExpedicion: manual(), lugarExpedicion: manual(), sexo: manual(), rh: manual(),
    estadoCivil: manual(), estadoCivilTextoLegal: manual(),
    domicilio: manual(), telefono: manual(), email: manual(),
    actividadEconomica: manual(), pep: null, aceptaNotificaciones: null, rol,
  }
}

function normalizeMatricula(m: string): string {
  return m.replace(/[-\s]/g, '').replace(/^0+/, '').toUpperCase()
}

function nameContains(a: string, b: string): boolean {
  const tokensA = new Set(a.split(/\s+/).filter((t) => t.length > 2))
  const tokensB = b.split(/\s+/).filter((t) => t.length > 2)
  return tokensB.filter((t) => tokensA.has(t)).length >= Math.min(2, tokensB.length)
}

function normalizeEstadoCivil(raw: string): string {
  const l = raw.toLowerCase()
  if (l.includes('solter')) return 'soltero'
  if (l.includes('casad') || l.includes('conyugal')) return 'casado'
  if (l.includes('divorci')) return 'divorciado'
  if (l.includes('viud') || l.includes('supérstite')) return 'viudo'
  if (l.includes('unión') || l.includes('union')) return 'union_libre'
  return raw
}