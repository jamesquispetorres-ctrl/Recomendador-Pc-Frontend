import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { ICONOS } from '../lib/icons'
import { useApp } from '../store/appStore'
import { USOS } from '../lib/format'

const EASE = [0.22, 1, 0.36, 1]
const N = USOS.length
const AUTOPLAY_MS = 4200

// Distancia circular entre la tarjeta i y la activa: …, -2, -1, 0, 1, 2, …
const offsetDe = (i, activo) => {
  let d = (i - activo) % N
  if (d > N / 2) d -= N
  if (d < -N / 2) d += N
  return d
}

// Pose 3D de cada tarjeta según su distancia a la del centro
const pose = (off) => {
  const abs = Math.abs(off)
  return {
    x: `${off * 58}%`,
    z: -abs * 180,
    rotateY: off === 0 ? 0 : off > 0 ? -42 : 42,
    scale: off === 0 ? 1 : 0.86,
    opacity: abs > 2 ? 0 : abs === 2 ? 0.45 : 1,
    filter: off === 0 ? 'brightness(1)' : 'brightness(0.55)',
  }
}

export default function Profiles() {
  const openWizard = useApp((s) => s.openWizard)
  const [activo, setActivo] = useState(0)
  const [pausado, setPausado] = useState(false)
  const reducir = useReducedMotion()
  const stageRef = useRef(null)
  const visible = useInView(stageRef, { margin: '-20%' })
  const arrastre = useRef(null)

  const ir = useCallback((i) => setActivo(((i % N) + N) % N), [])
  const siguiente = useCallback(() => setActivo((a) => (a + 1) % N), [])
  const anterior = useCallback(() => setActivo((a) => (a - 1 + N) % N), [])

  // Avance automático: solo si está en pantalla, sin interacción y sin "reducir movimiento"
  useEffect(() => {
    if (pausado || !visible || reducir) return
    const t = setInterval(siguiente, AUTOPLAY_MS)
    return () => clearInterval(t)
  }, [pausado, visible, reducir, siguiente, activo])

  const elegir = (u) => openWizard(1, { tipo_uso: u.value })

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); siguiente() }
    if (e.key === 'ArrowLeft') { e.preventDefault(); anterior() }
  }

  // Swipe / arrastre con puntero (táctil y ratón)
  const onPointerDown = (e) => { arrastre.current = { x: e.clientX, movido: false } }
  const onPointerMove = (e) => {
    if (!arrastre.current) return
    const dx = e.clientX - arrastre.current.x
    if (Math.abs(dx) > 50) {
      dx < 0 ? siguiente() : anterior()
      arrastre.current = { x: e.clientX, movido: true }
    }
  }
  const onPointerUp = () => { setTimeout(() => { arrastre.current = null }, 0) }

  const actual = USOS[activo]
  const IconActual = ICONOS[actual.icon]

  return (
    <section className="section coverflow-section" id="perfiles">
      <div className="container">
        <header className="section__head">
          <span className="eyebrow">Perfiles de uso</span>
          <h2>¿Para qué la vas a <span className="grad-text">usar</span>?</h2>
          <p>Cada perfil pondera distinto los componentes. Desliza, elige uno y empieza con un clic.</p>
        </header>
      </div>

      <div
        className="coverflow"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Perfiles de uso"
        tabIndex={0}
        onKeyDown={onKey}
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onFocus={() => setPausado(true)}
        onBlur={() => setPausado(false)}
      >
        <div
          className="coverflow__stage"
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          {USOS.map((u, i) => {
            const off = offsetDe(i, activo)
            const Icon = ICONOS[u.icon]
            const esActivo = off === 0
            return (
              <motion.button
                key={u.value}
                type="button"
                className={`cf-card${esActivo ? ' is-active' : ''}`}
                style={{ zIndex: N - Math.abs(off) }}
                initial={false}
                animate={pose(off)}
                transition={{ duration: reducir ? 0 : 0.75, ease: EASE }}
                tabIndex={esActivo ? 0 : -1}
                aria-hidden={Math.abs(off) > 2}
                aria-label={esActivo ? `Empezar con ${u.label}` : `Ver ${u.label}`}
                onClick={() => {
                  if (arrastre.current?.movido) return
                  esActivo ? elegir(u) : ir(i)
                }}
              >
                <img src={u.img} alt="" loading="lazy" draggable="false" />
                <span className="cf-card__shade" />
                <span className="cf-card__content">
                  <span className="cf-card__icon"><Icon size={20} /></span>
                  <strong>{u.label}</strong>
                  <small>{u.desc}</small>
                </span>
              </motion.button>
            )
          })}
        </div>

        <div className="coverflow__footer">
          <button type="button" className="icon-btn cf-arrow" onClick={anterior} aria-label="Perfil anterior">
            <ChevronLeft size={20} />
          </button>

          <div className="coverflow__caption" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={actual.value}
                className="coverflow__caption-in"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <button type="button" className="btn btn--primary" onClick={() => elegir(actual)}>
                  <IconActual size={17} /> Empezar con {actual.label} <ArrowRight size={17} />
                </button>
              </motion.div>
            </AnimatePresence>
            <div className="coverflow__dots" role="tablist" aria-label="Elegir perfil">
              {USOS.map((u, i) => (
                <button
                  key={u.value}
                  type="button"
                  role="tab"
                  aria-selected={i === activo}
                  aria-label={u.label}
                  className={i === activo ? 'is-active' : ''}
                  onClick={() => ir(i)}
                />
              ))}
            </div>
          </div>

          <button type="button" className="icon-btn cf-arrow" onClick={siguiente} aria-label="Perfil siguiente">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  )
}
