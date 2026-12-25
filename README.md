# 🐼 LaptopAI — Frontend

Recomendador de laptops y PCs con IA: el usuario responde 3 preguntas (uso, tipo de equipo y presupuesto) y recibe un ranking de equipos reales de Mercado Libre Perú, con un análisis explicado por Gemini, un comparador y un asistente conversacional (Panda).

---

## ✨ Funcionalidades

- **Asistente en 3 pasos** (`WizardModal`) con selección de perfil, tipo de equipo y presupuesto; en móvil se muestra como *bottom sheet*.
- **Resultados con puntuación explicada**: anillo de coincidencia, desglose por componente (CPU, GPU, RAM, almacenamiento, valor y afinidad), filtros y ordenamiento.
- **Comparador** de hasta 3 equipos con ganador por fila y veredicto.
- **Chat con Panda**, analista tecnológico con Gemini: memoria de la conversación y respuestas limitadas a hardware.
- **Demo guiada** de 14 pasos (driver.js) que recorre la app de forma automática para quien la visita por primera vez.
- **Modo sin conexión**: si la API no responde, el motor de puntuación se ejecuta en el navegador con un catálogo empaquetado.
- **Moneda PEN / USD** y preferencias guardadas en el navegador.
- Diseño *mobile-first*, accesible y con animaciones (motion).

---

## 🚀 Tecnologías

| Área | Herramientas |
|---|---|
| UI | React 19, Vite 8, CSS propio (design system oscuro, Space Grotesk + Inter) |
| Estado | Zustand (con `persist` para moneda y demo vista) |
| Animación e iconos | motion, lucide-react |
| Demo guiada | driver.js |
| Chat | react-markdown |
| Datos | Axios con interceptores y *fallback* local |

Las partes pesadas (demo guiada, chat y comparador) se cargan bajo demanda para mantener el bundle inicial ligero.

---

## 📁 Estructura

```text
src/
├── components/        # Navbar, Hero, Profiles, WizardModal, Results, EquipoCard,
│                      # ComparadorModal, CompareBar, ChatBot, Footer…
├── data/catalogo.json # Catálogo empaquetado para el modo sin conexión
├── lib/
│   ├── scoring.js     # Port en JS del motor de puntuación del backend
│   ├── format.js      # Precios, monedas, imágenes y nombres de perfiles
│   ├── demoTour.js    # Pasos de la demo guiada
│   └── icons.js       # Mapa explícito de iconos (tree-shaking)
├── services/          # Cliente Axios y llamadas a la API con respaldo local
├── store/appStore.js  # Estado global (Zustand)
└── App.jsx
```

---

## 🛠️ Puesta en marcha

```bash
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:8000/api
npm run dev             # http://localhost:5173
```

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Bundle de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | Linter con Oxlint |

---

## 🌐 Despliegue (Vercel)

`vercel.json` incluye *rewrites* para SPA y caché inmutable en `/assets/`. Configura `VITE_API_URL` con la URL pública del backend (por ejemplo `https://recomendador-pc-backend.onrender.com/api`).

Imágenes de stock: [Unsplash](https://unsplash.com).

## Créditos

- Avatar de Panda: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft, licencia MIT (`public/assets/panda.LICENSE.txt`).
