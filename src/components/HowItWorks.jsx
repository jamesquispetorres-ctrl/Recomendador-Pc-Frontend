import { motion } from 'motion/react'
import { MousePointerClick, BrainCircuit, Sparkles, Scale } from 'lucide-react'
import { useApp } from '../store/appStore'

const PASOS = [
  {
    icon: MousePointerClick,
    title: 'Cuéntanos qué necesitas',
    desc: 'Elige para qué lo usarás, si prefieres laptop o PC y cuánto quieres gastar.',
    step: 0,
  },
  {
    icon: BrainCircuit,
    title: 'El motor híbrido analiza',
    desc: 'Puntúa CPU, GPU, RAM y SSD según tu perfil, más similitud TF-IDF y relación precio-valor.',
    step: 1,
  },
  {
    icon: Sparkles,
    title: 'Gemini te lo explica',
    desc: 'Cada recomendación llega con un análisis en lenguaje simple: fortalezas y límites.',
    step: 2,
  },
  {
    icon: Scale,
    title: 'Compara y decide',
    desc: 'Pon hasta 3 equipos lado a lado, pregúntale al asistente y compra en la tienda.',
    step: 2,
  },
]

export default function HowItWorks() {
  const openWizard = useApp((s) => s.openWizard)
  return (
    <section className="section" id="como-funciona">
      <div className="container">
        <header className="section__head">
          <span className="eyebrow">Cómo funciona</span>
          <h2>De la duda a la compra en <span className="grad-text">4 pasos</span></h2>
          <p>Sin tecnicismos: tú dices qué necesitas y la IA hace el trabajo pesado.</p>
        </header>

        <ol className="steps">
          {PASOS.map((p, i) => (
            <motion.li
              key={p.title}
              className="step card card--hover"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            >
              <button className="step__btn" onClick={() => openWizard(p.step)} aria-label={`${p.title}: abrir asistente`}>
                <span className="step__num">0{i + 1}</span>
                <span className="step__icon"><p.icon size={22} /></span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </button>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
