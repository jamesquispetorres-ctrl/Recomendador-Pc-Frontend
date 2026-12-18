import { motion } from 'motion/react'
import { ArrowRight, PlayCircle, Sparkles } from 'lucide-react'
import { useApp } from '../store/appStore'
import { iniciarDemo } from '../lib/demo'
import { formatPrecio } from '../lib/format'

const EASE = [0.22, 1, 0.36, 1]

// Tiempo en que termina de abrirse la foto; el texto entra después.
const FOTO = 1.3
const PASO = 0.07

const LINEAS = [
  [{ t: 'Tu' }, { t: 'próxima' }, { t: 'laptop,' }],
  [{ t: 'elegida', grad: true }, { t: 'por', grad: true }, { t: 'IA', grad: true }],
  [{ t: 'en' }, { t: '30' }, { t: 'segundos.' }],
]
const TOTAL_PALABRAS = LINEAS.flat().length

const aparecer = (d) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: d, ease: EASE },
})

function TituloRevelado() {
  let i = 0
  return (
    <h1 className="hero__title" aria-label="Tu próxima laptop, elegida por IA en 30 segundos.">
      {LINEAS.map((linea, l) => (
        <span className="hero__line" key={l} aria-hidden="true">
          {linea.map((p) => {
            const delay = FOTO * 0.55 + i++ * PASO
            return (
              <span className="word" key={p.t}>
                <motion.span
                  className={p.grad ? 'word__in grad-text' : 'word__in'}
                  initial={{ y: '110%', rotate: 6 }}
                  animate={{ y: '0%', rotate: 0 }}
                  transition={{ duration: 0.8, delay, ease: EASE }}
                >
                  {p.t}
                </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

export default function Hero() {
  const openWizard = useApp((s) => s.openWizard)
  const stats = useApp((s) => s.stats)
  const moneda = useApp((s) => s.moneda)
  const despues = FOTO * 0.55 + TOTAL_PALABRAS * PASO + 0.25

  return (
    <section className="hero" id="inicio">
      {/* Foto a pantalla completa revelada con clip-path desde el centro */}
      <motion.div
        className="hero__media"
        aria-hidden="true"
        initial={{ clipPath: 'inset(38% 30% 38% 30% round 28px)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
        transition={{ duration: FOTO, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.img
          src="/assets/hero_poster.webp"
          alt=""
          fetchPriority="high"
          initial={{ scale: 1.35 }}
          animate={{ scale: 1.05 }}
          transition={{ duration: FOTO + 0.6, ease: EASE }}
        />
        <span className="hero__veil" />
      </motion.div>

      <div className="container hero__inner">
        <motion.div {...aparecer(FOTO * 0.45)} className="chip chip--glow">
          <Sparkles size={14} /> Machine Learning + Google Gemini
        </motion.div>

        <TituloRevelado />

        <motion.p {...aparecer(despues)} className="hero__lead">
          Responde 3 preguntas y un motor híbrido analiza CPU, GPU, RAM y precio de
          {' '}{stats?.total_equipos ?? 49} equipos reales de Mercado Libre Perú. Gemini te explica
          por qué cada uno encaja contigo.
        </motion.p>

        <motion.div {...aparecer(despues + 0.1)} className="hero__cta" id="tour-hero-cta">
          <button className="btn btn--primary btn--lg" onClick={() => openWizard(0)}>
            Encontrar mi equipo <ArrowRight size={18} />
          </button>
          <button className="btn btn--glass btn--lg" onClick={iniciarDemo}>
            <PlayCircle size={18} /> Ver demo guiada
          </button>
        </motion.div>

        <motion.dl {...aparecer(despues + 0.2)} className="hero__stats">
          <div><dt>{stats?.total_equipos ?? 49}</dt><dd>equipos reales</dd></div>
          <div><dt>{stats?.marcas ?? 12}</dt><dd>marcas</dd></div>
          <div><dt>{formatPrecio(stats?.precio_min ?? 899, moneda)}</dt><dd>desde</dd></div>
        </motion.dl>
      </div>

      <motion.a
        href="#como-funciona"
        className="scroll-cue"
        aria-label="Bajar"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: despues + 0.5 }}
      >
        <span />
      </motion.a>
    </section>
  )
}
