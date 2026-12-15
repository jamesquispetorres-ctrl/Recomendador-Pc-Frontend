import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Markdown from 'react-markdown'
import { Send, X, Sparkles, RotateCcw } from 'lucide-react'
import { useApp } from '../store/appStore'
import { chatConGemini } from '../services/equiposService'

const SALUDO = {
  rol: 'bot',
  texto: '¡Hola! Soy **Panda** 🐼, tu analista tecnológico. Pregúntame sobre laptops y PCs: qué equipo te conviene, qué significa una especificación o cuál es la mejor opción calidad-precio.',
}

const SUGERENCIAS = [
  'Laptop para programar con S/ 4000',
  '¿Cuál es la opción más barata?',
  '¿RTX 4060 o RTX 3050?',
  '¿Cuánta RAM necesito?',
]

export default function ChatBot() {
  const open = useApp((s) => s.chatOpen)
  const prefill = useApp((s) => s.chatPrefill)
  const resultados = useApp((s) => s.resultados)
  const { setChatOpen } = useApp.getState()
  const [mensajes, setMensajes] = useState([SALUDO])
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const [fuente, setFuente] = useState(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250)
  }, [open])

  useEffect(() => {
    if (!prefill || !open) return
    const auto = useApp.getState().chatAutoSend
    useApp.setState({ chatPrefill: '', chatAutoSend: false })
    if (auto) setTimeout(() => enviar(prefill), 500)
    else setTexto(prefill)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill, open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [mensajes, pensando])

  const enviar = async (contenido = texto) => {
    const mensaje = contenido.trim()
    if (!mensaje || pensando) return
    const historial = mensajes.slice(1)
    setMensajes((m) => [...m, { rol: 'user', texto: mensaje }])
    setTexto('')
    setPensando(true)
    const data = await chatConGemini({
      mensaje,
      historial,
      tipo_uso: resultados?.tipo_uso,
      tipo_equipo: resultados?.tipo_equipo,
      equipos: resultados?.recomendaciones?.slice(0, 12),
    })
    setFuente(data.fuente_ia)
    setMensajes((m) => [...m, { rol: 'bot', texto: data.respuesta || data.error || 'No pude responder, inténtalo otra vez.' }])
    setPensando(false)
  }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            className="chat-fab"
            id="tour-chat-fab"
            onClick={() => setChatOpen(true)}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.06 }}
            aria-label="Abrir chat con Panda, asistente de IA"
          >
            <img src="/assets/panda_logo.webp" alt="" />
            <span className="chat-fab__label">¿Dudas? Pregúntame</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            className="chat"
            id="tour-chat"
            role="dialog"
            aria-label="Chat con Panda"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <header className="chat__head">
              <img src="/assets/panda_logo.webp" alt="" />
              <div>
                <strong>Panda</strong>
                <small>
                  <i className={`dot ${fuente === 'local' ? 'dot--amber' : 'dot--green'}`} />
                  {fuente === 'local' ? 'Modo básico (sin Gemini)' : 'Asistente con Gemini'}
                </small>
              </div>
              <button className="icon-btn" onClick={() => { setMensajes([SALUDO]); setFuente(null) }} aria-label="Reiniciar conversación" title="Reiniciar"><RotateCcw size={16} /></button>
              <button className="icon-btn" onClick={() => setChatOpen(false)} aria-label="Cerrar chat"><X size={18} /></button>
            </header>

            <div className="chat__list" ref={listRef} aria-live="polite">
              {mensajes.map((m, i) => (
                <div key={i} className={`msg msg--${m.rol}`}>
                  {m.rol === 'bot' ? <Markdown>{m.texto}</Markdown> : <p>{m.texto}</p>}
                </div>
              ))}
              {pensando && (
                <div className="msg msg--bot msg--typing" aria-label="Panda está escribiendo">
                  <span /><span /><span />
                </div>
              )}
              {mensajes.length === 1 && !pensando && (
                <div className="chat__sugs">
                  {(resultados ? [`¿Cuál de mis resultados me conviene más?`, ...SUGERENCIAS.slice(1, 3)] : SUGERENCIAS).map((s) => (
                    <button key={s} onClick={() => enviar(s)}><Sparkles size={12} /> {s}</button>
                  ))}
                </div>
              )}
            </div>

            <form className="chat__form" onSubmit={(e) => { e.preventDefault(); enviar() }}>
              <input
                ref={inputRef}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Escribe tu pregunta…"
                maxLength={500}
                aria-label="Mensaje"
              />
              <button type="submit" className="btn btn--primary btn--icon" disabled={!texto.trim() || pensando} aria-label="Enviar">
                <Send size={16} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
