import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Upload, 
  FileText, 
  Copy, 
  Check, 
  Loader2,
  MessageSquare,
  Send,
  X,
  AlertCircle
} from 'lucide-react'

interface MensajeChat {
  id: string
  tipo: 'usuario' | 'asistente'
  contenido: string
  timestamp: Date
}

export default function Transcribir() {
  const [archivoSubido, setArchivoSubido] = useState<File | null>(null)
  const [procesando, setProcesando] = useState(false)
  const [textoExtraido, setTextoExtraido] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [mensajes, setMensajes] = useState<MensajeChat[]>([])
  const [pregunta, setPregunta] = useState('')
  const [respondiendo, setRespondiendo] = useState(false)

  const handleSubirArchivo = (archivo: File) => {
    setArchivoSubido(archivo)
    setProcesando(true)
    
    setTimeout(() => {
      setTextoExtraido(`CERTIFICADO DE TRADICIÓN Y LIBERTAD

OFICINA DE REGISTRO DE INSTRUMENTOS PÚBLICOS DE BOGOTÁ - ZONA NORTE

MATRÍCULA INMOBILIARIA: 050N-1234567

DIRECCIÓN DEL INMUEBLE: Carrera 15 No. 123-45, Apartamento 501, Bogotá D.C.

CÉDULA CATASTRAL: 01-02-0123-0456-000

PROPIETARIO ACTUAL:
JUAN CARLOS RODRÍGUEZ GÓMEZ
C.C. 1.234.567.890 de Bogotá

LINDEROS:
NORTE: Colinda con el Apartamento 502 en una extensión de 8.50 metros
SUR: Colinda con zona común de circulación en una extensión de 8.50 metros  
ORIENTE: Colinda con fachada exterior del edificio en una extensión de 12.30 metros
OCCIDENTE: Colinda con punto fijo de escaleras en una extensión de 12.30 metros

ÁREA PRIVADA: 85.50 M2
ÁREA CONSTRUIDA: 92.00 M2
COEFICIENTE DE COPROPIEDAD: 1.2345%

TRADICIÓN:
Anotación No. 8 - Fecha: 15/03/2020
COMPRAVENTA - Escritura Pública No. 1234 del 10/03/2020
Notaría 45 del Círculo de Bogotá
De: MARÍA ELENA LÓPEZ CASTRO C.C. 98.765.432
A: JUAN CARLOS RODRÍGUEZ GÓMEZ C.C. 1.234.567.890

SIN GRAVÁMENES NI LIMITACIONES AL DOMINIO`)
      setProcesando(false)
    }, 2000)
  }

  const handleCopiar = async (texto: string) => {
    await navigator.clipboard.writeText(texto)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const handleEnviarPregunta = () => {
    if (!pregunta.trim()) return

    const nuevaPregunta: MensajeChat = {
      id: crypto.randomUUID(),
      tipo: 'usuario',
      contenido: pregunta,
      timestamp: new Date()
    }
    
    setMensajes([...mensajes, nuevaPregunta])
    setPregunta('')
    setRespondiendo(true)

    setTimeout(() => {
      let respuesta = ''
      const preguntaLower = pregunta.toLowerCase()
      
      if (preguntaLower.includes('propietario') || preguntaLower.includes('dueño')) {
        respuesta = 'El propietario actual del inmueble es **JUAN CARLOS RODRÍGUEZ GÓMEZ**, identificado con cédula de ciudadanía número **1.234.567.890** expedida en Bogotá.'
      } else if (preguntaLower.includes('matrícula')) {
        respuesta = 'La matrícula inmobiliaria del predio es **050N-1234567**, registrada en la Oficina de Registro de Instrumentos Públicos de Bogotá - Zona Norte.'
      } else if (preguntaLower.includes('área') || preguntaLower.includes('metros')) {
        respuesta = 'El inmueble cuenta con un **área privada de 85.50 M²** y un **área construida de 92.00 M²**.'
      } else if (preguntaLower.includes('vendedor') || preguntaLower.includes('anterior')) {
        respuesta = 'El vendedor anterior fue **MARÍA ELENA LÓPEZ CASTRO** con C.C. 98.765.432. La compraventa se realizó mediante Escritura Pública No. 1234 del 10/03/2020 de la Notaría 45 del Círculo de Bogotá.'
      } else if (preguntaLower.includes('gravamen') || preguntaLower.includes('hipoteca')) {
        respuesta = 'Según el certificado de tradición, el inmueble se encuentra **SIN GRAVÁMENES NI LIMITACIONES AL DOMINIO**.'
      } else if (preguntaLower.includes('coeficiente')) {
        respuesta = 'El coeficiente de copropiedad del inmueble es de **1.2345%**.'
      } else {
        respuesta = 'Basándome en el documento cargado, puedo ayudarte con información sobre: propietario actual, matrícula inmobiliaria, áreas, tradición (vendedor anterior), gravámenes y coeficiente de copropiedad. ¿Qué dato específico necesitas?'
      }

      const nuevaRespuesta: MensajeChat = {
        id: crypto.randomUUID(),
        tipo: 'asistente',
        contenido: respuesta,
        timestamp: new Date()
      }
      
      setMensajes(prev => [...prev, nuevaRespuesta])
      setRespondiendo(false)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Transcribir Documentos</h1>
        <p className="text-slate-500 mt-1">Extrae texto de documentos escaneados y consulta información específica</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          {!archivoSubido ? (
            <label className="block">
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                <Upload className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-lg font-medium text-slate-600">Arrastra un archivo aquí</p>
                <p className="text-slate-400 mt-1">o haz clic para seleccionar</p>
                <p className="text-sm text-slate-400 mt-4">PDF, JPG o PNG • Máximo 10MB</p>
              </div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleSubirArchivo(file)
                }}
              />
            </label>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{archivoSubido.name}</p>
                    <p className="text-sm text-slate-400">
                      {(archivoSubido.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setArchivoSubido(null)
                    setTextoExtraido('')
                    setMensajes([])
                  }}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {procesando ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                    <p className="text-slate-600 font-medium">Procesando documento...</p>
                    <p className="text-sm text-slate-400 mt-1">Extrayendo texto con OCR</p>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-slate-800">Texto Extraído</h3>
                    <button
                      onClick={() => handleCopiar(textoExtraido)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
                    >
                      {copiado ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copiar todo
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 max-h-96 overflow-y-auto scrollbar-thin">
                    <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono">
                      {textoExtraido}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {textoExtraido && (
            <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">Secciones copiables</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Haz clic en cualquier sección del texto para copiarla individualmente. 
                    Ideal para transcribir linderos o datos específicos.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 flex flex-col h-[600px]">
          <div className="p-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Asistente Documental</h3>
                <p className="text-sm text-slate-500">Pregunta sobre el documento cargado</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
            {mensajes.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-500">No hay mensajes aún</p>
                  <p className="text-sm text-slate-400 mt-1">
                    {archivoSubido && textoExtraido 
                      ? 'Pregunta algo sobre el documento'
                      : 'Carga un documento para comenzar'
                    }
                  </p>
                </div>
              </div>
            ) : (
              mensajes.map((mensaje, index) => (
                <motion.div
                  key={mensaje.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex ${mensaje.tipo === 'usuario' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`
                    max-w-[85%] p-4 rounded-2xl
                    ${mensaje.tipo === 'usuario' 
                      ? 'bg-primary text-white rounded-br-md' 
                      : 'bg-slate-100 text-slate-700 rounded-bl-md'
                    }
                  `}>
                    <p className="text-sm whitespace-pre-wrap">{mensaje.contenido}</p>
                  </div>
                </motion.div>
              ))
            )}
            {respondiendo && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-slate-100 p-4 rounded-2xl rounded-bl-md">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                    <span className="text-sm text-slate-500">Analizando documento...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={pregunta}
                onChange={(e) => setPregunta(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleEnviarPregunta()}
                placeholder={textoExtraido ? "Ej: ¿Quién es el propietario?" : "Carga un documento primero..."}
                disabled={!textoExtraido}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={handleEnviarPregunta}
                disabled={!pregunta.trim() || !textoExtraido || respondiendo}
                className="p-3 bg-primary text-white rounded-xl hover:bg-primary-light transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
