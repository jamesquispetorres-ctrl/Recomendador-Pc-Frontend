/**
 * appStore.js — Estado global de la aplicación (Zustand).
 * Centralizarlo permite que el tour de la DEMO controle la UI paso a paso.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getRecomendaciones } from '../services/equiposService'

const scrollTo = (id) =>
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)

export const useApp = create(
  persist(
    (set, get) => ({
      // Preferencias
      moneda: 'PEN',
      setMoneda: (moneda) => set({ moneda }),

      // Asistente
      wizardOpen: false,
      wizardStep: 0,
      seleccion: { tipo_uso: '', tipo_equipo: 'ambos', presupuesto: 4000 },
      openWizard: (step = 0, preset = {}) =>
        set((s) => ({ wizardOpen: true, wizardStep: step, seleccion: { ...s.seleccion, ...preset } })),
      closeWizard: () => set({ wizardOpen: false }),
      setWizardStep: (wizardStep) => set({ wizardStep }),
      setSeleccion: (patch) => set((s) => ({ seleccion: { ...s.seleccion, ...patch } })),

      // Resultados
      resultados: null,
      loading: false,
      error: null,
      buscar: async (overrides = {}, opts = {}) => {
        const params = { ...get().seleccion, ...overrides }
        set({ loading: true, error: null, seleccion: params })
        try {
          const data = await getRecomendaciones(params, opts)
          set({ resultados: data, loading: false, wizardOpen: false, comparar: [] })
          scrollTo('resultados')
          return data
        } catch (err) {
          const errores = err?.response?.data?.errores
          set({
            loading: false,
            error: errores ? Object.values(errores).join(' · ') : 'No pudimos obtener recomendaciones. Inténtalo de nuevo.',
          })
          return null
        }
      },
      limpiar: () => set({ resultados: null, error: null, comparar: [] }),

      // Comparador (máx. 3)
      comparar: [],
      compareOpen: false,
      toggleComparar: (id) =>
        set((s) => {
          if (s.comparar.includes(id)) return { comparar: s.comparar.filter((x) => x !== id) }
          if (s.comparar.length >= 3) return { comparar: [...s.comparar.slice(1), id] }
          return { comparar: [...s.comparar, id] }
        }),
      setCompareOpen: (compareOpen) => set({ compareOpen }),

      // Chat
      chatOpen: false,
      setChatOpen: (chatOpen) => set({ chatOpen }),
      chatPrefill: '',
      chatAutoSend: false,
      apiStatus: 'checking',
      stats: null,
      setChatPrefill: (chatPrefill) => set({ chatPrefill }),

      // Demo
      demoActiva: false,
      setDemoActiva: (demoActiva) => set({ demoActiva }),
      tourVisto: false,
      setTourVisto: (tourVisto) => set({ tourVisto }),
    }),
    {
      name: 'laptopai-prefs',
      partialize: (s) => ({ moneda: s.moneda, tourVisto: s.tourVisto }),
    },
  ),
)
