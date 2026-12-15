import { motion } from 'motion/react'
import { ArrowRight, PlayCircle, Cpu, MemoryStick, Gpu, Sparkles, ShieldCheck } from 'lucide-react'
import { useApp } from '../store/appStore'
import { iniciarDemo } from '../lib/demo'
import { formatPrecio } from '../lib/format'
import ScoreRing from './ScoreRing'

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] },
})

const BARRAS = [
  { label: 'GPU', icon: Gpu, v: 88 },
  { label: 'CPU', icon: Cpu, v: 92 },
  { label: 'RAM', icon: MemoryStick, v: 94 },
]

export default function Hero() {
  const openWizard = useApp((s) => s.openWizard)
  const stats = useApp((s) => s.stats)
  const moneda = useApp((s) => s.moneda)

  return (
    <section className="hero" id="inicio">
      <div className="hero__bg" aria-hidden="true">
        <img src="/assets/hero_poster.webp" alt="" fetchPriority="high" />
      </div>
      <div className="hero__grid" aria-hidden="true" />
      <div className="aurora" aria-hidden="true"><span /><span /><span /></div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <motion.div {...fade(0)} className="chip chip--glow">
            <Sparkles size={14} /> Machine Learning + Google Gemini
          </motion.div>

          <motion.h1 {...fade(0.08)}>
            Tu próxima laptop,<br />
            <span className="grad-text">elegida por IA</span> en 30 segundos.
          </motion.h1>

          <motion.p {...fade(0.16)} className="hero__lead">
            Responde 3 preguntas y un motor híbrido analiza CPU, GPU, RAM y precio de
            {' '}{stats?.total_equipos ?? 49} equipos reales de Mercado Libre Perú. Gemini te explica
            por qué cada uno encaja contigo.
          </motion.p>

          <motion.div {...fade(0.24)} className="hero__cta" id="tour-hero-cta">
            <button className="btn btn--primary btn--lg" onClick={() => openWizard(0)}>
              Encontrar mi equipo <ArrowRight size={18} />
            </button>
            <button className="btn btn--glass btn--lg" onClick={iniciarDemo}>
              <PlayCircle size={18} /> Ver demo guiada
            </button>
          </motion.div>

          <motion.dl {...fade(0.32)} className="hero__stats">
            <div><dt>{stats?.total_equipos ?? 49}</dt><dd>equipos reales</dd></div>
            <div><dt>{stats?.marcas ?? 12}</dt><dd>marcas</dd></div>
            <div>
              <dt>{formatPrecio(stats?.precio_min ?? 899, moneda)}</dt>
              <dd>desde</dd>
            </div>
          </motion.dl>
        </div>

        {/* Tarjeta de vista previa del producto */}
        <motion.div
          className="hero__preview"
          initial={{ opacity: 0, y: 40, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <div className="preview-card">
            <div className="preview-card__img">
              <img src="/assets/laptop_gaming.webp" alt="" />
              <span className="chip chip--dark">#1 para Gaming</span>
            </div>
            <div className="preview-card__body">
              <div className="preview-card__head">
                <div>
                  <small>Asus</small>
                  <strong>ROG Zephyrus G14</strong>
                </div>
                <ScoreRing value={94} size={64} />
              </div>
              {BARRAS.map((b, i) => (
                <div className="mini-bar" key={b.label}>
                  <b.icon size={14} />
                  <span>{b.label}</span>
                  <div><motion.i initial={{ width: 0 }} animate={{ width: `${b.v}%` }} transition={{ delay: 0.9 + i * 0.15, duration: 1 }} /></div>
                </div>
              ))}
              <p className="preview-card__ia">
                <Sparkles size={14} /> “Su RTX 4070 mueve juegos AAA a más de 100 FPS en 1080p.”
              </p>
            </div>
          </div>

          <motion.div className="float-badge float-badge--a" animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity }}>
            <ShieldCheck size={16} /> Precios reales
          </motion.div>
          <motion.div className="float-badge float-badge--b" animate={{ y: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity }}>
            <Sparkles size={16} /> Explicado por Gemini
          </motion.div>
        </motion.div>
      </div>

      <a href="#como-funciona" className="scroll-cue" aria-label="Bajar">
        <span />
      </a>
    </section>
  )
}
