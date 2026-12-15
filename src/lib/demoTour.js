/**
 * demoTour.js — Demo guiada e interactiva.
 *
 * Usa driver.js para resaltar zonas de la página y, entre pasos, controla la
 * app a través del store global: abre el asistente, elige opciones, lanza la
 * búsqueda, abre el comparador y hace una pregunta al chatbot. El visitante
 * solo pulsa "Siguiente" y ve el producto funcionando de punta a punta.
 */
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useApp } from '../store/appStore'

const store = () => useApp.getState()
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

/** Espera a que exista un elemento en el DOM (tras abrir un modal, etc.). */
async function esperarElemento(selector, timeout = 30000) {
  const inicio = Date.now()
  while (Date.now() - inicio < timeout) {
    const el = document.querySelector(selector)
    if (el && el.getBoundingClientRect().height > 0) {
      await esperar(380) // deja terminar la animación de entrada
      return el
    }
    await esperar(80)
  }
  return null
}

/** Anima el slider de presupuesto para que se vea el cambio. */
async function animarPresupuesto(destino) {
  const { seleccion, setSeleccion } = store()
  const pasos = 14
  const ini = seleccion.presupuesto
  for (let i = 1; i <= pasos; i++) {
    setSeleccion({ presupuesto: Math.round((ini + ((destino - ini) * i) / pasos) / 100) * 100 })
    await esperar(35)
  }
}

/** Crea un paso que ejecuta una acción y espera a que aparezca el siguiente elemento. */
function avanzarTras(accion, selectorSiguiente) {
  return async (_el, _step, { driver: d }) => {
    document.body.classList.add('tour-busy')
    await accion()
    if (selectorSiguiente) await esperarElemento(selectorSiguiente)
    document.body.classList.remove('tour-busy')
    d.moveNext()
  }
}

let activo = null

export function iniciarDemo() {
  if (activo) return
  const s = store()
  s.closeWizard()
  s.setCompareOpen(false)
  s.setChatOpen(false)
  s.setDemoActiva(true)
  window.scrollTo({ top: 0, behavior: 'smooth' })

  activo = driver({
    showProgress: true,
    progressText: '{{current}} / {{total}}',
    nextBtnText: 'Siguiente →',
    prevBtnText: '←',
    doneBtnText: '¡Probar yo mismo!',
    showButtons: ['next', 'close'],
    allowClose: true,
    overlayColor: '#05050a',
    overlayOpacity: 0.72,
    stagePadding: 8,
    stageRadius: 18,
    popoverClass: 'tour-pop',
    smoothScroll: true,
    disableActiveInteraction: true,
    onDestroyed: () => {
      activo = null
      document.body.classList.remove('tour-busy')
      const st = store()
      st.setDemoActiva(false)
      st.setTourVisto(true)
      st.setCompareOpen(false)
    },
    steps: [
      {
        popover: {
          title: '👋 Bienvenido a LaptopAI',
          description:
            'En 60 segundos verás cómo un <b>motor de Machine Learning</b> y <b>Google Gemini</b> eligen el equipo ideal. Yo manejo la app; tú solo pulsa <b>Siguiente</b> (o usa las flechas del teclado).',
        },
      },
      {
        element: '#tour-hero-cta',
        popover: {
          title: 'Todo empieza aquí',
          description: 'Un solo botón abre el asistente. Nada de registros ni formularios largos.',
          side: 'bottom',
        },
      },
      {
        element: '#como-funciona .steps',
        popover: {
          title: 'El proceso en 4 pasos',
          description: 'Tú respondes 3 preguntas; el motor puntúa cada equipo y Gemini explica el resultado.',
          side: 'top',
          onNextClick: avanzarTras(async () => {
            store().limpiar()
            store().openWizard(0, { tipo_uso: '', tipo_equipo: 'ambos', presupuesto: 3500 })
          }, '#tour-uso'),
        },
      },
      {
        element: '#tour-uso',
        onHighlighted: async () => {
          await esperar(700)
          store().setSeleccion({ tipo_uso: 'gaming' })
        },
        popover: {
          title: 'Paso 1 · ¿Para qué lo usarás?',
          description: 'Elegimos <b>Gaming</b>. Con este perfil la GPU pesa un 45% del score; en programación pesaría más la CPU y la RAM.',
          side: 'right',
          onNextClick: avanzarTras(async () => store().setWizardStep(1), '#tour-tipo'),
        },
      },
      {
        element: '#tour-tipo',
        onHighlighted: async () => {
          await esperar(600)
          store().setSeleccion({ tipo_equipo: 'laptop' })
        },
        popover: {
          title: 'Paso 2 · Laptop o PC',
          description: 'Queremos portabilidad: <b>Laptop</b>.',
          side: 'bottom',
          onNextClick: avanzarTras(async () => store().setWizardStep(2), '#tour-presupuesto'),
        },
      },
      {
        element: '#tour-presupuesto',
        onHighlighted: async () => {
          await esperar(500)
          await animarPresupuesto(6500)
        },
        popover: {
          title: 'Paso 3 · Presupuesto',
          description: 'Subimos el tope a <b>S/ 6 500</b>. Puedes cambiar a dólares con el selector S/ · US$ del menú.',
          side: 'top',
        },
      },
      {
        element: '#tour-buscar',
        popover: {
          title: 'Lanzamos el análisis',
          description: 'La IA revisa todo el catálogo, puntúa procesador, gráficos, memoria y almacenamiento según tu perfil, y prepara una explicación para cada equipo.',
          side: 'top',
          onNextClick: avanzarTras(async () => {
            const online = store().apiStatus === 'online'
            await store().buscar({}, { timeout: online ? 25000 : 4000 })
          }, '#tour-top-pick'),
        },
      },
      {
        element: '#tour-top-pick',
        popover: {
          title: '🏆 Tu mejor coincidencia',
          description: 'El anillo muestra el % de coincidencia con tu perfil. Verde = excelente, cian = muy recomendable.',
          side: 'top',
        },
      },
      {
        element: '#tour-desglose',
        popover: {
          title: 'Un score que se explica solo',
          description: 'Nada de cajas negras: ves cuánto aporta cada componente y la relación precio-valor.',
          side: 'left',
        },
      },
      {
        element: '#tour-ia',
        popover: {
          title: '✨ Explicación en lenguaje humano',
          description: 'Gemini resume por qué este equipo te conviene y qué limitaciones tiene.',
          side: 'top',
          onNextClick: avanzarTras(async () => {
            const recs = store().resultados?.recomendaciones || []
            recs.slice(0, 3).forEach((e) => {
              if (!store().comparar.includes(e.id)) store().toggleComparar(e.id)
            })
          }, '#tour-compare-bar'),
        },
      },
      {
        element: '#tour-compare-bar',
        popover: {
          title: 'Añade equipos al comparador',
          description: 'Con el botón <b>+</b> de cada tarjeta eliges hasta 3 equipos. Ya añadimos los 3 primeros.',
          side: 'top',
          onNextClick: avanzarTras(async () => store().setCompareOpen(true), '#tour-comparador'),
        },
      },
      {
        element: '#tour-comparador',
        popover: {
          title: 'Cara a cara',
          description: 'Se resalta el ganador de cada fila y un veredicto final según tu perfil.',
          side: 'left',
          onNextClick: avanzarTras(async () => {
            store().setCompareOpen(false)
            await esperar(250)
            useApp.setState({
              chatOpen: true,
              chatPrefill: '¿Cuál de estas laptops me conviene más para jugar y por qué?',
              chatAutoSend: true,
            })
          }, '#tour-chat'),
        },
      },
      {
        element: '#tour-chat',
        popover: {
          title: '🐼 Pregúntale a Panda',
          description: 'Un asistente con IA que conoce tus resultados y todo el catálogo, y recuerda la conversación para preguntas de seguimiento.',
          side: 'left',
          onNextClick: avanzarTras(async () => {
            store().setChatOpen(false)
            await esperar(300)
          }),
        },
      },
      {
        popover: {
          title: '🎉 ¡Ahora es tu turno!',
          description: 'Cierra la demo y prueba con tu propio perfil y presupuesto. Panda queda disponible en la esquina inferior derecha.',
        },
      },
    ],
  })

  setTimeout(() => activo?.drive(), 350)
}
