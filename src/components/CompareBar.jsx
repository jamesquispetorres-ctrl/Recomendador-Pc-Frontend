import { AnimatePresence, motion } from 'motion/react'
import { Scale, X } from 'lucide-react'
import { useApp } from '../store/appStore'
import { imagenEquipo, nombreEquipo } from '../lib/format'

export default function CompareBar() {
  const ids = useApp((s) => s.comparar)
  const resultados = useApp((s) => s.resultados)
  const { toggleComparar, setCompareOpen } = useApp.getState()
  const equipos = ids.map((id) => resultados?.recomendaciones?.find((e) => e.id === id)).filter(Boolean)

  return (
    <AnimatePresence>
      {equipos.length > 0 && (
        <motion.div
          className="compare-bar"
          id="tour-compare-bar"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 260 }}
        >
          <div className="compare-bar__items">
            {equipos.map((e) => (
              <div key={e.id} className="compare-bar__item" title={nombreEquipo(e)}>
                <img src={imagenEquipo(e)} alt="" />
                <span>{nombreEquipo(e)}</span>
                <button onClick={() => toggleComparar(e.id)} aria-label={`Quitar ${nombreEquipo(e)}`}><X size={12} /></button>
              </div>
            ))}
            {equipos.length < 3 && <span className="compare-bar__hint">Añade hasta {3 - equipos.length} más</span>}
          </div>
          <button className="btn btn--primary btn--sm" disabled={equipos.length < 2} onClick={() => setCompareOpen(true)}>
            <Scale size={14} /> Comparar ({equipos.length})
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
