import { ArrowRight, MessageCircle } from 'lucide-react'
import { useApp } from '../store/appStore'

export default function FinalCta() {
  const { openWizard, setChatOpen } = useApp.getState()
  return (
    <section className="section">
      <div className="container">
        <div className="final-cta">
          <div className="aurora aurora--soft" aria-hidden="true"><span /><span /></div>
          <h2>¿Listo para encontrar <span className="grad-text">tu equipo ideal</span>?</h2>
          <p>Toma menos de un minuto. Sin registros, sin spam.</p>
          <div className="final-cta__btns">
            <button className="btn btn--primary btn--lg" onClick={() => openWizard(0)}>
              Empezar ahora <ArrowRight size={18} />
            </button>
            <button className="btn btn--glass btn--lg" onClick={() => setChatOpen(true)}>
              <MessageCircle size={18} /> Hablar con Panda
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
