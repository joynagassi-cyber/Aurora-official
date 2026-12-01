import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang } from '../types'

type UIState = {
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
}

export const useUIStore = create<UIState>()(persist(
  (set) => ({
    lang: 'fr',
    setLang: (lang) => set({ lang }),
    toggleLang: () => set((state) => ({ lang: state.lang === 'fr' ? 'en' : 'fr' })),
  }),
  { name: 'aurora.ui.v1', partialize: (state) => ({ lang: state.lang }) },
))
