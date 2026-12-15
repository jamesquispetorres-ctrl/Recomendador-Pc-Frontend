import { useEffect, useState } from 'react'
import { Menu, X, PlayCircle, Sparkles } from 'lucide-react'
import { useApp } from '../store/appStore'
import { iniciarDemo } from '../lib/demo'

const LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#perfiles', label: 'Perfiles' },
]

const ESTADOS = {
  checking: { label: 'Despertando API…', cls: 'is-checking', title: 'El servidor gratuito de Render tarda ~40 s en despertar' },
  online: { label: 'API en línea', cls: 'is-online', title: 'Backend Django conectado' },
  offline: { label: 'Modo local', cls: 'is-offline', title: 'Sin conexión al backend: las recomendaciones se calculan en tu navegador' },
}

export function MonedaToggle() {
  const moneda = useApp((s) => s.moneda)
  const setMoneda = useApp((s) => s.setMoneda)
  return (
    <div className="seg" role="group" aria-label="Moneda">
      {['PEN', 'USD'].map((m) => (
        <button key={m} className={moneda === m ? 'active' : ''} onClick={() => setMoneda(m)} aria-pressed={moneda === m}>
          {m === 'PEN' ? 'S/' : 'US$'}
        </button>
      ))}
    </div>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const openWizard = useApp((s) => s.openWizard)
  const apiStatus = useApp((s) => s.apiStatus) || 'checking'
  const estado = ESTADOS[apiStatus]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#" className="brand" aria-label="LaptopAI inicio">
          <img src="/assets/panda_logo.webp" alt="" width="36" height="36" />
          <span>Laptop<b>AI</b></span>
        </a>

        <nav className="nav__links" aria-label="Principal">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>

        <div className="nav__actions">
          <span className={`api-pill ${estado.cls}`} title={estado.title}>
            <i />
            {estado.label}
          </span>
          <MonedaToggle />
          <button className="btn btn--ghost btn--sm hide-sm" onClick={iniciarDemo} id="tour-demo-btn">
            <PlayCircle size={16} /> Demo guiada
          </button>
          <button className="btn btn--primary btn--sm hide-sm" onClick={() => openWizard(0)}>
            <Sparkles size={16} /> Recomendar
          </button>
          <button className="icon-btn show-sm" onClick={() => setOpen((o) => !o)} aria-label="Abrir menú" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="nav__mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <div className="nav__mobile-row">
            <span className={`api-pill ${estado.cls}`}><i />{estado.label}</span>
          </div>
          <button className="btn btn--ghost" onClick={() => { setOpen(false); iniciarDemo() }}>
            <PlayCircle size={18} /> Ver demo guiada
          </button>
          <button className="btn btn--primary" onClick={() => { setOpen(false); openWizard(0) }}>
            <Sparkles size={18} /> Recomiéndame un equipo
          </button>
        </div>
      )}
    </header>
  )
}
