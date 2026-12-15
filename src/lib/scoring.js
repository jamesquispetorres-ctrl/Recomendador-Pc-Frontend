/**
 * scoring.js — Puerto en JavaScript del motor híbrido del backend
 * (backend/recomendaciones/ml_engine.py).
 *
 * Se usa como respaldo cuando la API no responde (p. ej. Render dormido),
 * para que la demo siempre muestre resultados. La similitud TF-IDF se
 * aproxima con coincidencia de palabras clave del perfil.
 */
import catalogo from '../data/catalogo.json'

export const PERFILES = {
  gaming:       'gaming juegos gpu nvidia geforce rtx gtx rx fps 144hz hx 16gb 32gb ssd',
  'diseño':     'diseño edición video color oled ips ram 16gb 32gb rtx ssd creativo',
  oficina:      'oficina productividad ligero batería empresarial thinkpad probook ssd',
  estudiante:   'estudiante universidad ligero económico batería ssd 8gb 16gb',
  programacion: 'programación desarrollo ram 16gb 32gb procesador núcleos ssd linux docker',
  multimedia:   'multimedia streaming pantalla oled sonido 4k gráficos batería',
}

const PESOS = {
  gaming:       { gpu: 0.45, cpu: 0.25, ram: 0.18, almacenamiento: 0.12 },
  'diseño':     { gpu: 0.30, cpu: 0.30, ram: 0.27, almacenamiento: 0.13 },
  programacion: { gpu: 0.08, cpu: 0.40, ram: 0.35, almacenamiento: 0.17 },
  oficina:      { gpu: 0.05, cpu: 0.40, ram: 0.30, almacenamiento: 0.25 },
  estudiante:   { gpu: 0.10, cpu: 0.35, ram: 0.30, almacenamiento: 0.25 },
  multimedia:   { gpu: 0.25, cpu: 0.30, ram: 0.25, almacenamiento: 0.20 },
}
const PESO_VALOR = { gaming: 0.10, 'diseño': 0.10, programacion: 0.12, oficina: 0.32, estudiante: 0.35, multimedia: 0.15 }
const PESO_TFIDF = 0.12
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export function puntuarCpu(proc = '') {
  const p = proc.toLowerCase()
  const apple = p.match(/\bm([1-4])\b/)
  if (p.includes('apple') && apple) return { 1: 68, 2: 76, 3: 85, 4: 92 }[apple[1]]
  let base = 50
  if (/i9|ryzen 9|ultra 9/.test(p)) base = 88
  else if (/i7|ryzen 7|ultra 7/.test(p)) base = 76
  else if (/i5|ryzen 5|ultra 5/.test(p)) base = 62
  else if (/i3|ryzen 3/.test(p)) base = 42
  const m = p.match(/(\d{4,5})([a-z]{0,2})\b/)
  if (m) {
    const [, num, suf] = m
    if (suf === 'hx' || suf === 'k') base += 10
    else if (suf === 'h' || suf === 'hs') base += 5
    else if (suf === 'u') base -= 6
    else if (suf === 'g' || suf === 'gt') base -= 3
    if (p.includes('intel') && !p.includes('ultra')) {
      const gen = num.length === 5 ? Number(num.slice(0, 2)) : Number(num[0])
      if (gen <= 7) base -= 22
      else if (gen <= 10) base -= 10
    }
  }
  if (p.includes('ultra') && /-1\d\dh\b/.test(p)) base += 6
  return clamp(base, 20, 100)
}

const GPU_TABLA = [
  [/rtx\s*4090/, 100], [/rtx\s*4080/, 95], [/rtx\s*3080/, 86], [/rtx\s*4070/, 88],
  [/rtx\s*3070/, 80], [/rtx\s*4060/, 80], [/rtx\s*4050/, 72], [/rtx\s*3060/, 72],
  [/rtx\s*3050/, 60], [/rtx\s*2050/, 48], [/gtx\s*1660/, 50], [/gtx\s*1650/, 42],
  [/rx\s*7[6-9]00/, 82], [/rx\s*6[6-9]00/, 72],
  [/m4.*gpu/, 66], [/m3.*gpu/, 58], [/m2.*gpu/, 50], [/m1.*gpu/, 42],
  [/arc/, 38], [/iris xe/, 28], [/radeon.*(vega|graphics)|vega/, 25], [/uhd|hd graphics/, 14],
]
export function puntuarGpu(gpu = '') {
  const g = gpu.toLowerCase()
  for (const [re, pts] of GPU_TABLA) if (re.test(g)) return pts
  if (/rtx|geforce|radeon rx/.test(g)) return 65
  return 18
}

export function puntuarRam(gb = 0) {
  if (gb >= 64) return 100
  if (gb >= 32) return 94
  if (gb >= 24) return 84
  if (gb >= 16) return 72
  if (gb >= 12) return 56
  if (gb >= 8) return 40
  return 22
}

export function puntuarAlmacenamiento(t = '') {
  const s = t.toLowerCase().replace(/\s/g, '')
  const tb = s.match(/(\d+(?:\.\d+)?)tb/)
  const gb = s.match(/(\d+)gb/)
  const cap = tb ? Number(tb[1]) * 1024 : gb ? Number(gb[1]) : 256
  let pts = cap >= 2048 ? 100 : cap >= 1024 ? 88 : cap >= 512 ? 70 : cap >= 256 ? 48 : 30
  if (!s.includes('ssd') && !s.includes('nvme')) pts = Math.trunc(pts * 0.55)
  return pts
}

const ECONOMICOS = new Set(['oficina', 'estudiante'])

export function puntuarValor(precio, presupuesto, tipoUso = '') {
  if (!presupuesto) return 70
  const r = precio / presupuesto
  if (r > 1) return 0
  if (ECONOMICOS.has(tipoUso)) return Math.trunc(100 - r * 65)
  if (r >= 0.6) return Math.trunc(100 - (r - 0.6) * 60)
  return Math.trunc(70 + r * 50)
}

export function etiquetaPara(score) {
  if (score >= 85) return 'Coincidencia excelente'
  if (score >= 72) return 'Muy recomendable'
  if (score >= 60) return 'Buena opción'
  return 'Alternativa económica'
}

function afinidad(equipos, tipoUso) {
  const palabras = (PERFILES[tipoUso] || '').split(' ')
  const raw = equipos.map((e) => {
    const texto = `${e.marca} ${e.modelo} ${e.procesador} ${e.memoria_ram}gb ${e.almacenamiento} ${e.tarjeta_grafica}`.toLowerCase()
    return palabras.reduce((n, w) => n + (w && texto.includes(w) ? 1 : 0), 0)
  })
  const max = Math.max(1, ...raw)
  return raw.map((v) => v / max)
}

export function puntuar(equipos, tipoUso, presupuesto) {
  const pesos = PESOS[tipoUso] || PESOS.oficina
  const pv = PESO_VALOR[tipoUso] ?? 0.15
  const phw = 1 - pv - PESO_TFIDF
  const sims = afinidad(equipos, tipoUso)

  return equipos
    .map((e, i) => {
      const d = {
        cpu: puntuarCpu(e.procesador),
        gpu: puntuarGpu(e.tarjeta_grafica),
        ram: puntuarRam(e.memoria_ram),
        almacenamiento: puntuarAlmacenamiento(e.almacenamiento),
      }
      const hw = Object.entries(pesos).reduce((s, [k, w]) => s + d[k] * w, 0)
      const valor = puntuarValor(e.precio, presupuesto, tipoUso)
      const af = sims[i] * 100
      const score = clamp(Math.round(hw * phw + af * PESO_TFIDF + valor * pv), 0, 99)
      return {
        ...e,
        moneda: 'PEN',
        score_afinidad: sims[i],
        porcentaje_beneficio: score,
        etiqueta_beneficio: etiquetaPara(score),
        desglose: { ...d, valor, afinidad: Math.round(af) },
        ahorro: presupuesto ? Math.max(0, presupuesto - e.precio) : 0,
        explicacion: null,
      }
    })
    .sort((a, b) => b.porcentaje_beneficio - a.porcentaje_beneficio || a.precio - b.precio)
}

const NOMBRE_COMP = { gpu: 'su GPU', cpu: 'su procesador', ram: 'su memoria RAM', almacenamiento: 'su almacenamiento' }
const NOMBRE_USO = {
  gaming: 'gaming', 'diseño': 'diseño y edición', oficina: 'trabajo de oficina',
  estudiante: 'estudios', programacion: 'programación', multimedia: 'multimedia',
}

export function explicacionLocal(e, tipoUso) {
  const [top] = Object.entries(NOMBRE_COMP).sort((a, b) => e.desglose[b[0]] - e.desglose[a[0]])
  return `Destaca por ${top[1]} (${e.procesador}, ${e.memoria_ram} GB RAM, ${e.tarjeta_grafica}), una combinación equilibrada para ${NOMBRE_USO[tipoUso] || tipoUso}.`
}

export function recomendarLocal({ presupuesto, tipo_uso, tipo_equipo }) {
  const filtrados = catalogo.filter(
    (e) => e.precio <= presupuesto && (tipo_equipo === 'ambos' || e.tipo === tipo_equipo),
  )
  const recomendaciones = puntuar(filtrados, tipo_uso, presupuesto)
    .slice(0, 12)
    .map((e) => ({ ...e, explicacion: explicacionLocal(e, tipo_uso) }))
  return {
    total: recomendaciones.length,
    presupuesto,
    moneda: 'PEN',
    tipo_uso,
    tipo_equipo,
    fuente_ia: 'local',
    recomendaciones,
  }
}

export function statsLocales() {
  const precios = catalogo.map((e) => e.precio)
  return {
    total_equipos: catalogo.length,
    laptops: catalogo.filter((e) => e.tipo === 'laptop').length,
    pcs: catalogo.filter((e) => e.tipo === 'pc_escritorio').length,
    marcas: new Set(catalogo.map((e) => e.marca)).size,
    precio_min: Math.min(...precios),
    precio_max: Math.max(...precios),
    gemini: false,
  }
}

export { catalogo }
