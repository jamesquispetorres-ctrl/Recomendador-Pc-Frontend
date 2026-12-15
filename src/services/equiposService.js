/**
 * equiposService.js — Llamadas a la API con respaldo local.
 *
 * Si el backend no responde (Render free se duerme tras 15 min de inactividad),
 * las recomendaciones se calculan en el navegador con el mismo algoritmo, así
 * la experiencia nunca se rompe.
 */
import api from './api'
import { catalogo, recomendarLocal, statsLocales } from '../lib/scoring'

export const getEquipos = (filtros = {}) => api.get('/equipos/', { params: filtros }).then((r) => r.data)

export const getHealth = () => api.get('/health/', { timeout: 60000 }).then((r) => r.data)

export async function getStats() {
  try {
    const { data } = await api.get('/stats/', { timeout: 8000 })
    return { ...data, origen: 'api' }
  } catch {
    return { ...statsLocales(), origen: 'local' }
  }
}

export async function getRecomendaciones(params, { timeout = 25000 } = {}) {
  try {
    const { data } = await api.post('/recomendar/', params, { timeout })
    return { ...data, origen: 'api' }
  } catch (err) {
    // Errores de validación sí se muestran al usuario
    if (err?.response?.status === 400) throw err
    console.info('[LaptopAI] API no disponible, usando motor local:', err?.message)
    return { ...recomendarLocal(params), origen: 'local' }
  }
}

export async function chatConGemini({ mensaje, historial, tipo_uso, tipo_equipo, equipos }) {
  try {
    const { data } = await api.post(
      '/chat/',
      { mensaje, historial, tipo_uso, tipo_equipo, equipos },
      { timeout: 30000 },
    )
    return data
  } catch {
    return { respuesta: respuestaLocal(mensaje, equipos?.length ? equipos : catalogo), fuente_ia: 'local' }
  }
}

function respuestaLocal(mensaje, equipos) {
  const m = mensaje.toLowerCase()
  const nombre = (e) => (/custom/i.test(e.marca) ? e.modelo : `${e.marca} ${e.modelo}`)
  const porPrecio = [...equipos].sort((a, b) => a.precio - b.precio)
  if (/^\s*(hola|holi|buenas|buenos|hey|hi|qué tal|que tal)\b/.test(m) && m.length < 30) {
    return '¡Hola! 👋 Para recomendarte bien cuéntame dos cosas: **¿para qué usarás el equipo?** (estudios, gaming, diseño, programación…) y **¿cuál es tu presupuesto?**'
  }
  if (/gracias/.test(m)) return '¡De nada! Si quieres, abre el asistente con tu presupuesto y te muestro las mejores opciones. 🐼'
  if (/barat|económic|economic|menos/.test(m)) {
    const e = porPrecio[0]
    return `La opción más económica del catálogo es **${nombre(e)}** a **S/ ${e.precio.toLocaleString('es-PE')}** (${e.procesador}, ${e.memoria_ram} GB RAM).`
  }
  if (/conviene|mejor|recomiend|elijo|cuál|cual/.test(m) && equipos[0]?.porcentaje_beneficio) {
    const e = equipos[0]
    return `Según tu perfil, la mejor opción es **${nombre(e)}** con **${e.porcentaje_beneficio}% de coincidencia**: ${e.procesador}, ${e.memoria_ram} GB RAM y ${e.tarjeta_grafica}, a S/ ${e.precio.toLocaleString('es-PE')}.`
  }
  if (/gam|jueg|jugar|rtx/.test(m)) {
    const e = porPrecio.find((x) => /rtx/i.test(x.tarjeta_grafica))
    if (e) return `Para jugar, la RTX más accesible es **${nombre(e)}** con **${e.tarjeta_grafica}** a S/ ${e.precio.toLocaleString('es-PE')}. Si puedes subir el presupuesto, una RTX 4060 rinde ~40% más.`
  }
  if (/program|código|codigo|docker/.test(m)) {
    return 'Para programar prioriza **16 GB de RAM o más**, un **SSD de 512 GB** y un procesador de serie H o HX. Abre el asistente con tu presupuesto y te muestro las mejores opciones.'
  }
  if (/ram/.test(m)) return 'La **RAM** es la memoria de trabajo: con 8 GB vas justo, **16 GB** es lo ideal hoy y 32 GB conviene para edición de video o virtualización.'
  if (/ssd|almacen/.test(m)) return 'Un **SSD** hace que el equipo arranque y abra programas varias veces más rápido que un disco duro. Recomiendo mínimo **512 GB**.'
  return 'Ahora respondo en **modo básico**, sin IA. Puedo ayudarte con preguntas sobre gaming, programación, la opción más barata, RAM o SSD. Para recomendaciones personalizadas usa el botón **Recomendar**.'
}
