import { motion } from 'motion/react'
import { Cpu, MemoryStick, HardDrive, Gpu, Sparkles, ExternalLink, Plus, Check, MapPin, MessageCircle, Monitor } from 'lucide-react'
import { useApp } from '../store/appStore'
import { formatPrecio, imagenEquipo, nombreEquipo } from '../lib/format'
import ScoreRing from './ScoreRing'

const BARRAS = [
  { k: 'cpu', label: 'CPU' },
  { k: 'gpu', label: 'GPU' },
  { k: 'ram', label: 'RAM' },
  { k: 'almacenamiento', label: 'SSD' },
  { k: 'valor', label: 'Valor' },
]

export function Desglose({ d, id }) {
  if (!d) return null
  return (
    <div className="breakdown" id={id}>
      {BARRAS.map((b) => (
        <div className="breakdown__row" key={b.k}>
          <span>{b.label}</span>
          <div className="breakdown__bar">
            <motion.i
              initial={{ width: 0 }}
              whileInView={{ width: `${d[b.k] ?? 0}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <b>{d[b.k] ?? 0}</b>
        </div>
      ))}
    </div>
  )
}

export default function EquipoCard({ equipo, index, destacado = false, fuenteIa }) {
  const moneda = useApp((s) => s.moneda)
  const comparar = useApp((s) => s.comparar)
  const toggleComparar = useApp((s) => s.toggleComparar)
  const nombre = nombreEquipo(equipo)
  const enComparador = comparar.includes(equipo.id)

  const preguntar = () => {
    useApp.setState({
      chatOpen: true,
      chatPrefill: `¿Por qué me recomiendas la ${nombre}? ¿Qué limitaciones tiene?`,
    })
  }

  return (
    <motion.article
      className={`eq-card ${destacado ? 'eq-card--top' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: destacado ? 0 : Math.min(index, 6) * 0.05 }}
      id={destacado ? 'tour-top-pick' : undefined}
    >
      <div className="eq-card__media">
        <img src={imagenEquipo(equipo)} alt="" loading={destacado ? 'eager' : 'lazy'} />
        <span className="eq-card__rank">#{index + 1}</span>
        {destacado && <span className="chip chip--glow eq-card__flag"><Sparkles size={12} /> Mejor coincidencia</span>}
        <span className="eq-card__type">{equipo.tipo === 'laptop' ? 'Laptop' : 'PC escritorio'}</span>
      </div>

      <div className="eq-card__body">
        <div className="eq-card__head">
          <div>
            <small className="eq-card__brand">{/custom/i.test(equipo.marca) ? 'Armada a medida' : equipo.marca}</small>
            <h3 title={nombre}>{nombre}</h3>
            <span className="eq-card__label">{equipo.etiqueta_beneficio}</span>
          </div>
          <ScoreRing value={equipo.porcentaje_beneficio} size={destacado ? 76 : 58} />
        </div>

        <ul className="specs">
          <li><Cpu size={14} /><span>{equipo.procesador}</span></li>
          <li><Gpu size={14} /><span>{equipo.tarjeta_grafica || 'Integrada'}</span></li>
          <li><MemoryStick size={14} /><span>{equipo.memoria_ram} GB RAM</span></li>
          <li><HardDrive size={14} /><span>{equipo.almacenamiento}</span></li>
          {equipo.tamanio_pantalla && <li><Monitor size={14} /><span>{equipo.tamanio_pantalla}"</span></li>}
        </ul>

        {destacado && <Desglose d={equipo.desglose} id="tour-desglose" />}

        {equipo.explicacion && (
          <div className="ia-note" id={destacado ? 'tour-ia' : undefined}>
            <span className="ia-note__tag">
              <Sparkles size={12} /> {fuenteIa === 'gemini' ? 'Análisis de Gemini' : 'Análisis automático'}
            </span>
            <p>{equipo.explicacion}</p>
          </div>
        )}

        <div className="eq-card__foot">
          <div className="price">
            <strong>{formatPrecio(equipo.precio, moneda)}</strong>
            <small><MapPin size={11} /> {equipo.tienda} · {equipo.ciudad}</small>
          </div>
          <div className="eq-card__actions">
            <button
              className={`icon-btn ${enComparador ? 'icon-btn--on' : ''}`}
              onClick={() => toggleComparar(equipo.id)}
              aria-pressed={enComparador}
              title={enComparador ? 'Quitar del comparador' : 'Añadir al comparador'}
            >
              {enComparador ? <Check size={16} /> : <Plus size={16} />}
            </button>
            <button className="icon-btn" onClick={preguntar} title="Preguntar a Panda sobre este equipo">
              <MessageCircle size={16} />
            </button>
            <a className="btn btn--primary btn--sm" href={equipo.enlace_compra} target="_blank" rel="noopener noreferrer">
              Ver oferta <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
