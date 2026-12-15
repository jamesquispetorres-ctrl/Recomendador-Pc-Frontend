// Tipo de cambio referencial PEN → USD (solo para mostrar; los precios reales están en soles)
export const TIPO_CAMBIO = 3.75

export function formatPrecio(precioPen, moneda = 'PEN', { decimales = 0 } = {}) {
  const valor = moneda === 'USD' ? Number(precioPen) / TIPO_CAMBIO : Number(precioPen)
  const simbolo = moneda === 'USD' ? 'US$' : 'S/'
  return `${simbolo} ${valor.toLocaleString('es-PE', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })}`
}

export function nombreEquipo(e) {
  const marca = e.marca || ''
  const modelo = e.modelo || ''
  if (/custom/i.test(marca)) return modelo
  return modelo.toLowerCase().startsWith(marca.toLowerCase()) ? modelo : `${marca} ${modelo}`.trim()
}

const UNSPLASH = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`

export const IMAGENES = {
  gaming: '/assets/laptop_gaming.webp',
  ultrabook: '/assets/laptop_ultrabook.webp',
  diseno: '/assets/laptop_design.webp',
  estudiante: '/assets/laptop_student.webp',
  pcGamer: UNSPLASH('photo-1696710257827-75e2e5954059'),
  pcWorkstation: UNSPLASH('photo-1719927604476-dc404b85358f'),
  pcOficina: UNSPLASH('photo-1587302912306-cf1ed9c33146', 700),
}

/** Elige una imagen representativa según el tipo y los componentes del equipo. */
export function imagenEquipo(e) {
  if (e.imagen_url) return e.imagen_url
  const gpu = (e.tarjeta_grafica || '').toLowerCase()
  const texto = `${e.marca} ${e.modelo}`.toLowerCase()
  const dedicada = /rtx|gtx|rx \d/.test(gpu)
  if (e.tipo === 'pc_escritorio') {
    if (/4080|workstation|i9|ryzen 9/.test(`${texto} ${e.procesador}`.toLowerCase())) return IMAGENES.pcWorkstation
    return dedicada || /gamer|gaming/.test(texto) ? IMAGENES.pcGamer : IMAGENES.pcOficina
  }
  if (dedicada) return /vivobook pro|studio|creator/.test(texto) ? IMAGENES.diseno : IMAGENES.gaming
  if (/apple|macbook|spectre|yoga|oled|expertbook|zenbook|flip/.test(texto)) return IMAGENES.ultrabook
  if (/vivobook|omnibook/.test(texto)) return IMAGENES.diseno
  return IMAGENES.estudiante
}

export const USOS = [
  { value: 'gaming', label: 'Gaming', desc: 'FPS altos y gráficos al máximo', img: '/assets/laptop_gaming.webp', icon: 'Gamepad2' },
  { value: 'diseño', label: 'Diseño y video', desc: 'Adobe, render y color preciso', img: '/assets/laptop_design.webp', icon: 'Palette' },
  { value: 'programacion', label: 'Programación', desc: 'Compilar, Docker y multitarea', img: IMAGENES.pcWorkstation, icon: 'Code2' },
  { value: 'estudiante', label: 'Estudios', desc: 'Ligera, económica y duradera', img: '/assets/laptop_student.webp', icon: 'GraduationCap' },
  { value: 'oficina', label: 'Oficina', desc: 'Productividad todo el día', img: '/assets/laptop_ultrabook.webp', icon: 'Briefcase' },
  { value: 'multimedia', label: 'Multimedia', desc: 'Streaming, series y música', img: IMAGENES.pcGamer, icon: 'Clapperboard' },
]

export const TIPOS_EQUIPO = [
  { value: 'laptop', label: 'Laptop', desc: 'Portátil, trabaja donde quieras', icon: 'Laptop' },
  { value: 'pc_escritorio', label: 'PC de escritorio', desc: 'Más potencia por cada sol', icon: 'Monitor' },
  { value: 'ambos', label: 'Me da igual', desc: 'Muéstrame lo mejor de ambos', icon: 'Shuffle' },
]

export const NOMBRE_USO = Object.fromEntries(USOS.map((u) => [u.value, u.label]))
