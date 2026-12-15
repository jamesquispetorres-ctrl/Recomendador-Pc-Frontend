import { useEffect } from 'react'
import { motion } from 'motion/react'
import { X, Trophy, ExternalLink, Sparkles } from 'lucide-react'
import { useApp } from '../store/appStore'
import { formatPrecio, imagenEquipo, nombreEquipo } from '../lib/format'
import ScoreRing from './ScoreRing'

// mejor: 'max' | 'min' | null  — para resaltar el ganador de cada fila
const FILAS = [
  { label: 'Coincidencia', get: (e) => `${e.porcentaje_beneficio}%`, val: (e) => e.porcentaje_beneficio, mejor: 'max' },
  { label: 'Precio', get: (e, m) => formatPrecio(e.precio, m), val: (e) => e.precio, mejor: 'min' },
  { label: 'Procesador', get: (e) => e.procesador, val: (e) => e.desglose?.cpu, mejor: 'max' },
  { label: 'Gráficos', get: (e) => e.tarjeta_grafica || 'Integrada', val: (e) => e.desglose?.gpu, mejor: 'max' },
  { label: 'RAM', get: (e) => `${e.memoria_ram} GB`, val: (e) => e.memoria_ram, mejor: 'max' },
  { label: 'Almacenamiento', get: (e) => e.almacenamiento, val: (e) => e.desglose?.almacenamiento, mejor: 'max' },
  { label: 'Pantalla', get: (e) => (e.tamanio_pantalla ? `${e.tamanio_pantalla}"` : 'Monitor aparte'), val: () => null },
  { label: 'Tipo', get: (e) => (e.tipo === 'laptop' ? 'Laptop' : 'PC escritorio'), val: () => null },
]

function ganador(equipos, fila) {
  if (!fila.mejor) return -1
  const vals = equipos.map(fila.val)
  if (vals.some((v) => v == null) || new Set(vals).size === 1) return -1
  const objetivo = fila.mejor === 'max' ? Math.max(...vals) : Math.min(...vals)
  return vals.indexOf(objetivo)
}

export default function ComparadorModal() {
  const ids = useApp((s) => s.comparar)
  const resultados = useApp((s) => s.resultados)
  const moneda = useApp((s) => s.moneda)
  const close = () => useApp.getState().setCompareOpen(false)
  const equipos = ids.map((id) => resultados?.recomendaciones?.find((e) => e.id === id)).filter(Boolean)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !useApp.getState().demoActiva && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  if (equipos.length === 0) return null
  const campeon = equipos.reduce((a, b) => (b.porcentaje_beneficio > a.porcentaje_beneficio ? b : a))

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <motion.div
        className="sheet compare"
        id="tour-comparador"
        role="dialog"
        aria-modal="true"
        aria-label="Comparador de equipos"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 26, stiffness: 260 }}
      >
        <div className="compare__head">
          <div>
            <span className="eyebrow">Comparador</span>
            <h2>Cara a cara</h2>
          </div>
          <button className="icon-btn" onClick={close} aria-label="Cerrar comparador"><X size={18} /></button>
        </div>

        <div className="compare__verdict">
          <Trophy size={18} />
          <p>
            Para tu perfil gana <strong>{nombreEquipo(campeon)}</strong> con {campeon.porcentaje_beneficio}% de coincidencia
            {campeon.precio !== Math.min(...equipos.map((e) => e.precio)) && ', aunque no es la más barata'}.
          </p>
        </div>

        <div className="compare__scroll">
          <table className="compare__table" style={{ '--cols': equipos.length }}>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Característica</span></th>
                {equipos.map((e) => (
                  <th key={e.id} scope="col">
                    <div className="compare__eq">
                      <img src={imagenEquipo(e)} alt="" />
                      <ScoreRing value={e.porcentaje_beneficio} size={48} />
                      <strong>{nombreEquipo(e)}</strong>
                      {e.id === campeon.id && <span className="chip chip--glow"><Sparkles size={11} /> Ganador</span>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FILAS.map((f) => {
                const g = ganador(equipos, f)
                return (
                  <tr key={f.label}>
                    <th scope="row">{f.label}</th>
                    {equipos.map((e, i) => (
                      <td key={e.id} className={i === g ? 'win' : ''}>{f.get(e, moneda)}</td>
                    ))}
                  </tr>
                )
              })}
              <tr>
                <th scope="row">Comprar</th>
                {equipos.map((e) => (
                  <td key={e.id}>
                    <a className="btn btn--primary btn--sm" href={e.enlace_compra} target="_blank" rel="noopener noreferrer">
                      Ver oferta <ExternalLink size={13} />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
