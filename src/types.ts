export type Lang = 'fr' | 'en'
export type Localized = Record<Lang, string>
export type CreationType = {
  id: string
  icon: string
  accent: string
  status: string
  wave: string
  editor: { kind: 'canvas' | 'timeline'; defaultDuration?: number }
  name: Localized
  menu: Localized
  desc: Localized
  starts?: Array<{ id: string; name: Localized; w: number; h: number; unit: string }>
}
export type Place = { id: string; route: string; icon: string; label: Localized }
export type Project = {
  id: string
  typeId: string
  formatId?: string
  startId?: string
  title: string
  createdAt: string
  updatedAt: string
  thumbSeed: number
}
