import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PlayCircle, X } from 'lucide-react'
import { useApp } from '../store/appStore'
import { iniciarDemo } from '../lib/demo'

/** Invita a la demo guiada a quien entra por primera vez. */
export default function WelcomeToast() {
  const tourVisto = useApp((s) => s.tourVisto)
  const demoActiva = useApp((s) => s.demoActiva)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (tourVisto) return
    const t = setTimeout(() => setVisible(true), 2500)
    return () => clearTimeout(t)
  }, [tourVisto])

  const cerrar = () => {
    setVisible(false)
    useApp.getState().setTourVisto(true)
  }

  return (
    <AnimatePresence>
      {visible && !tourVisto && !demoActiva && (
        <motion.div
          className="toast"
          role="status"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <img src="/assets/panda_logo.webp" alt="" />
          <div>
            <strong>¿Primera vez aquí?</strong>
            <p>Mira cómo funciona en una demo guiada de 60 segundos.</p>
            <div className="toast__btns">
              <button className="btn btn--primary btn--sm" onClick={() => { setVisible(false); iniciarDemo() }}>
                <PlayCircle size={14} /> Ver demo
              </button>
              <button className="btn btn--ghost btn--sm" onClick={cerrar}>Ahora no</button>
            </div>
          </div>
          <button className="icon-btn toast__x" onClick={cerrar} aria-label="Cerrar"><X size={14} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
