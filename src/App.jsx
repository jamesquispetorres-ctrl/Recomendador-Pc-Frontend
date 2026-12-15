import { useEffect, lazy, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { useApp } from './store/appStore'
import { getHealth, getStats } from './services/equiposService'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import BrandMarquee from './components/BrandMarquee'
import HowItWorks from './components/HowItWorks'
import Profiles from './components/Profiles'
import Results from './components/Results'
import FinalCta from './components/FinalCta'
import Footer from './components/Footer'
import WizardModal from './components/WizardModal'
import CompareBar from './components/CompareBar'
import WelcomeToast from './components/WelcomeToast'

const ComparadorModal = lazy(() => import('./components/ComparadorModal'))
const ChatBot = lazy(() => import('./components/ChatBot'))

export default function App() {
  const wizardOpen = useApp((s) => s.wizardOpen)
  const compareOpen = useApp((s) => s.compareOpen)

  // Despierta el backend (Render free se duerme) y carga métricas para la portada
  useEffect(() => {
    getStats().then((stats) => useApp.setState({ stats }))
    useApp.setState({ apiStatus: 'checking' })
    getHealth()
      .then(() => {
        useApp.setState({ apiStatus: 'online' })
        getStats().then((stats) => useApp.setState({ stats }))
      })
      .catch(() => useApp.setState({ apiStatus: 'offline' }))
  }, [])

  // Bloquea el scroll del fondo con modales abiertos
  useEffect(() => {
    document.body.style.overflow = wizardOpen || compareOpen ? 'hidden' : ''
  }, [wizardOpen, compareOpen])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar />
      <main id="contenido">
        <Hero />
        <BrandMarquee />
        <HowItWorks />
        <Profiles />
        <Results />
        <FinalCta />
      </main>
      <Footer />

      <WizardModal />
      <CompareBar />
      {compareOpen && (
        <Suspense fallback={null}>
          <ComparadorModal />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <ChatBot />
      </Suspense>
      <WelcomeToast />
    </MotionConfig>
  )
}
