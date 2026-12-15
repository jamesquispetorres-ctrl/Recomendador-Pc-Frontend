import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, ArrowLeft, ArrowRight, Check, Search, LoaderCircle } from 'lucide-react'
import { useApp } from '../store/appStore'
import { USOS, TIPOS_EQUIPO, NOMBRE_USO, formatPrecio } from '../lib/format'
import { ICONOS } from '../lib/icons'

const PASOS = [
  { label: 'Uso', title: '¿Para qué usarás tu equipo?', sub: 'Esto define qué componentes pesan más en el análisis.' },
  { label: 'Tipo', title: '¿Laptop o PC de escritorio?', sub: 'Las PCs dan más potencia por sol; las laptops, movilidad.' },
  { label: 'Presupuesto', title: '¿Cuánto quieres invertir?', sub: 'Solo verás equipos que no superen este monto.' },
]

const PRESETS = [2000, 3000, 4500, 6000, 8000, 10000]
const MIN = 900
const MAX = 10000

export default function WizardModal() {
  const open = useApp((s) => s.wizardOpen)
  const step = useApp((s) => s.wizardStep)
  const sel = useApp((s) => s.seleccion)
  const loading = useApp((s) => s.loading)
  const error = useApp((s) => s.error)
  const moneda = useApp((s) => s.moneda)
  const { closeWizard, setWizardStep, setSeleccion, buscar } = useApp.getState()
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !useApp.getState().demoActiva) closeWizard()
    }
    document.addEventListener('keydown', onKey)
    dialogRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [open, closeWizard])

  const puedeSeguir = step === 0 ? Boolean(sel.tipo_uso) : step === 1 ? Boolean(sel.tipo_equipo) : sel.presupuesto >= MIN
  const siguiente = () => (step < 2 ? setWizardStep(step + 1) : buscar())
  const pct = ((sel.presupuesto - MIN) / (MAX - MIN)) * 100

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && !useApp.getState().demoActiva && closeWizard()}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            className="sheet wizard"
            id="tour-wizard"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wizard-title"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          >
            <div className="wizard__top">
              <ol className="stepper" aria-label="Progreso">
                {PASOS.map((p, i) => (
                  <li key={p.label} className={i < step ? 'done' : i === step ? 'active' : ''}>
                    <button onClick={() => i < step && setWizardStep(i)} disabled={i > step} aria-current={i === step ? 'step' : undefined}>
                      <span>{i < step ? <Check size={12} /> : i + 1}</span>
                      {p.label}
                    </button>
                  </li>
                ))}
              </ol>
              <button className="icon-btn" onClick={closeWizard} aria-label="Cerrar asistente"><X size={18} /></button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                className="wizard__body"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22 }}
              >
                <h2 id="wizard-title">{PASOS[step].title}</h2>
                <p className="muted">{PASOS[step].sub}</p>

                {step === 0 && (
                  <div className="choice-grid choice-grid--3" id="tour-uso">
                    {USOS.map((u) => {
                      const Icon = ICONOS[u.icon]
                      const activo = sel.tipo_uso === u.value
                      return (
                        <button
                          key={u.value}
                          className={`choice choice--img ${activo ? 'active' : ''}`}
                          onClick={() => setSeleccion({ tipo_uso: u.value })}
                          onDoubleClick={() => { setSeleccion({ tipo_uso: u.value }); setWizardStep(1) }}
                          aria-pressed={activo}
                          data-uso={u.value}
                        >
                          <img src={u.img} alt="" loading="lazy" />
                          <span className="choice__icon"><Icon size={18} /></span>
                          <strong>{u.label}</strong>
                          <small>{u.desc}</small>
                          {activo && <span className="choice__check"><Check size={14} /></span>}
                        </button>
                      )
                    })}
                  </div>
                )}

                {step === 1 && (
                  <div className="choice-grid" id="tour-tipo">
                    {TIPOS_EQUIPO.map((t) => {
                      const Icon = ICONOS[t.icon]
                      const activo = sel.tipo_equipo === t.value
                      return (
                        <button
                          key={t.value}
                          className={`choice choice--big ${activo ? 'active' : ''}`}
                          onClick={() => setSeleccion({ tipo_equipo: t.value })}
                          aria-pressed={activo}
                          data-tipo={t.value}
                        >
                          <span className="choice__icon choice__icon--lg"><Icon size={28} /></span>
                          <strong>{t.label}</strong>
                          <small>{t.desc}</small>
                          {activo && <span className="choice__check"><Check size={14} /></span>}
                        </button>
                      )
                    })}
                  </div>
                )}

                {step === 2 && (
                  <div className="budget" id="tour-presupuesto">
                    <div className="budget__value">
                      <span>Hasta</span>
                      <strong>{formatPrecio(sel.presupuesto, moneda)}</strong>
                      {moneda === 'USD' && <small>≈ {formatPrecio(sel.presupuesto, 'PEN')}</small>}
                    </div>
                    <input
                      type="range"
                      min={MIN}
                      max={MAX}
                      step={100}
                      value={sel.presupuesto}
                      onChange={(e) => setSeleccion({ presupuesto: Number(e.target.value) })}
                      style={{ '--pct': `${pct}%` }}
                      aria-label="Presupuesto máximo"
                    />
                    <div className="budget__scale"><span>{formatPrecio(MIN, moneda)}</span><span>{formatPrecio(MAX, moneda)}</span></div>
                    <div className="chips">
                      {PRESETS.map((p) => (
                        <button key={p} className={`chip-btn ${sel.presupuesto === p ? 'active' : ''}`} onClick={() => setSeleccion({ presupuesto: p })}>
                          {formatPrecio(p, moneda)}
                        </button>
                      ))}
                    </div>
                    <div className="summary">
                      <span>{NOMBRE_USO[sel.tipo_uso] || 'Sin perfil'}</span>
                      <span>{TIPOS_EQUIPO.find((t) => t.value === sel.tipo_equipo)?.label}</span>
                      <span>≤ {formatPrecio(sel.presupuesto, moneda)}</span>
                    </div>
                  </div>
                )}

                {error && <p className="alert" role="alert">{error}</p>}
              </motion.div>
            </AnimatePresence>

            <div className="wizard__nav">
              {step > 0 ? (
                <button className="btn btn--ghost" onClick={() => setWizardStep(step - 1)}>
                  <ArrowLeft size={16} /> Atrás
                </button>
              ) : <span />}
              <button className="btn btn--primary" onClick={siguiente} disabled={!puedeSeguir || loading} id="tour-buscar">
                {loading ? (
                  <><LoaderCircle size={16} className="spin" /> Analizando equipos…</>
                ) : step < 2 ? (
                  <>Siguiente <ArrowRight size={16} /></>
                ) : (
                  <><Search size={16} /> Ver recomendaciones</>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
