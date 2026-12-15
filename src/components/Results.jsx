import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Sparkles, SlidersHorizontal, RotateCcw, Trash2, Search, Cpu } from 'lucide-react'
import { useApp } from '../store/appStore'
import { NOMBRE_USO, TIPOS_EQUIPO, formatPrecio } from '../lib/format'
import EquipoCard from './EquipoCard'

const ORDENES = {
  match: { label: 'Mejor coincidencia', fn: (a, b) => b.porcentaje_beneficio - a.porcentaje_beneficio },
  precioAsc: { label: 'Precio: menor a mayor', fn: (a, b) => a.precio - b.precio },
  precioDesc: { label: 'Precio: mayor a menor', fn: (a, b) => b.precio - a.precio },
  ram: { label: 'Más RAM', fn: (a, b) => b.memoria_ram - a.memoria_ram },
}

function Skeletons() {
  return (
    <div className="grid-cards" aria-busy="true" aria-label="Cargando recomendaciones">
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" />)}
    </div>
  )
}

export default function Results() {
  const resultados = useApp((s) => s.resultados)
  const loading = useApp((s) => s.loading)
  const moneda = useApp((s) => s.moneda)
  const { openWizard, limpiar } = useApp.getState()
  const [orden, setOrden] = useState('match')
  const [filtro, setFiltro] = useState('todos')

  const lista = useMemo(() => {
    if (!resultados?.recomendaciones) return []
    const base = resultados.recomendaciones.filter((e) => filtro === 'todos' || e.tipo === filtro)
    return [...base].sort(ORDENES[orden].fn)
  }, [resultados, orden, filtro])

  if (!resultados && !loading) return null

  const [top, ...resto] = lista
  const hayAmbos = new Set(resultados?.recomendaciones?.map((e) => e.tipo)).size > 1
  const fuente = resultados?.fuente_ia

  return (
    <section className="section results" id="resultados">
      <div className="container">
        <header className="results__head">
          <div>
            <span className="eyebrow">Tus recomendaciones</span>
            <h2>
              {loading ? 'Analizando el catálogo…' : resultados.total > 0
                ? <>Encontramos <span className="grad-text">{resultados.total} equipos</span> para ti</>
                : 'Sin coincidencias exactas'}
            </h2>
            {resultados && (
              <div className="summary">
                <span>{NOMBRE_USO[resultados.tipo_uso]}</span>
                <span>{TIPOS_EQUIPO.find((t) => t.value === resultados.tipo_equipo)?.label}</span>
                <span>≤ {formatPrecio(resultados.presupuesto, moneda)}</span>
                <span className={`source source--${fuente}`} title={resultados.origen === 'local' ? 'Calculado en tu navegador porque el servidor no respondió' : 'Calculado por el backend'}>
                  {fuente === 'gemini' ? <><Sparkles size={12} /> Explicado por Gemini</> : <><Cpu size={12} /> {resultados.origen === 'local' ? 'Motor local (sin conexión)' : 'Motor híbrido ML'}</>}
                </span>
              </div>
            )}
          </div>
          <div className="results__actions">
            <button className="btn btn--ghost btn--sm" onClick={() => openWizard(0)}><RotateCcw size={14} /> Nueva búsqueda</button>
            <button className="btn btn--ghost btn--sm" onClick={limpiar} aria-label="Limpiar resultados"><Trash2 size={14} /></button>
          </div>
        </header>

        {loading && <Skeletons />}

        {!loading && resultados?.total === 0 && (
          <div className="empty card">
            <Search size={32} />
            <h3>No hay equipos dentro de ese presupuesto</h3>
            <p className="muted">Prueba a subirlo un poco o a incluir PCs de escritorio, que suelen ser más baratas.</p>
            <button className="btn btn--primary" onClick={() => openWizard(2)}>Ajustar presupuesto</button>
          </div>
        )}

        {!loading && lista.length > 0 && (
          <>
            <div className="toolbar">
              {hayAmbos ? (
                <div className="seg" role="group" aria-label="Filtrar por tipo">
                  {[['todos', 'Todos'], ['laptop', 'Laptops'], ['pc_escritorio', 'PCs']].map(([v, l]) => (
                    <button key={v} className={filtro === v ? 'active' : ''} onClick={() => setFiltro(v)}>{l}</button>
                  ))}
                </div>
              ) : <span />}
              <label className="select">
                <SlidersHorizontal size={14} />
                <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar">
                  {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
                </select>
              </label>
            </div>

            <motion.div layout className="results__top">
              <EquipoCard key={top.id} equipo={top} index={0} destacado fuenteIa={fuente} />
            </motion.div>

            {resto.length > 0 && (
              <div className="grid-cards">
                {resto.map((e, i) => (
                  <EquipoCard key={e.id} equipo={e} index={i + 1} fuenteIa={fuente} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
