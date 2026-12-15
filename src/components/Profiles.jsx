import { motion } from 'motion/react'
import { ICONOS } from '../lib/icons'
import { ArrowUpRight } from 'lucide-react'
import { useApp } from '../store/appStore'
import { USOS } from '../lib/format'

export default function Profiles() {
  const openWizard = useApp((s) => s.openWizard)
  return (
    <section className="section" id="perfiles">
      <div className="container">
        <header className="section__head">
          <span className="eyebrow">Perfiles de uso</span>
          <h2>¿Para qué la vas a <span className="grad-text">usar</span>?</h2>
          <p>Cada perfil pondera distinto los componentes. Elige uno y empieza con un clic.</p>
        </header>

        <div className="bento">
          {USOS.map((u, i) => {
            const Icon = ICONOS[u.icon]
            return (
              <motion.button
                key={u.value}
                className={`bento__item bento__item--${i}`}
                onClick={() => openWizard(1, { tipo_uso: u.value })}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              >
                <img src={u.img} alt="" loading="lazy" />
                <span className="bento__shade" />
                <span className="bento__content">
                  <span className="bento__icon"><Icon size={20} /></span>
                  <strong>{u.label}</strong>
                  <small>{u.desc}</small>
                </span>
                <ArrowUpRight className="bento__arrow" size={20} />
              </motion.button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
