import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUIStore } from '../state/ui'
import { Icon } from '../components/ui/Icon'

type FilterId = 'all' | 'visuals' | 'flyers' | 'social' | 'cards' | 'ads'

const modelGroups = [
  { id: 'all', fr: 'Tous les modèles', en: 'All templates', available: true },
  { id: 'visuals', fr: 'Visuels', en: 'Visuals', available: true },
  { id: 'logos', fr: 'Logos', en: 'Logos', available: false },
  { id: 'videos', fr: 'Vidéos', en: 'Videos', available: false },
  { id: 'logomotion', fr: 'LogoMotion', en: 'LogoMotion', available: false },
  { id: 'animation', fr: 'Animation', en: 'Animation', available: false },
  { id: 'interfaces', fr: 'Interfaces', en: 'Interfaces', available: false },
] as const
const subgroups: Array<{ id: FilterId; fr: string; en: string }> = [
  { id: 'all', fr: 'Tous', en: 'All' },
  { id: 'visuals', fr: 'Visuels', en: 'Visuals' },
  { id: 'flyers', fr: 'Flyers', en: 'Flyers' },
  { id: 'social', fr: 'Posts réseaux sociaux', en: 'Social posts' },
  { id: 'cards', fr: 'Cartes', en: 'Cards' },
  { id: 'ads', fr: 'Publicités', en: 'Ads' },
]
const aspectOptions = [
  { label: '3:4', id: 'poster-a3' },
  { label: '1:1', id: 'ig-post' },
  { label: '9:16', id: 'story' },
  { label: 'A5', id: 'flyer-a5' },
]
const designs: Array<{ id: string; fr: string; en: string; style: string; categories: FilterId[] }> = [
  { id: 'event', fr: 'Affiche événement', en: 'Event poster', style: 'event', categories: ['visuals', 'flyers', 'social'] },
  { id: 'minimal', fr: 'Affiche minimaliste', en: 'Minimal poster', style: 'minimal', categories: ['visuals', 'flyers', 'cards'] },
  { id: 'type', fr: 'Affiche typographique', en: 'Typography poster', style: 'type', categories: ['visuals', 'cards'] },
  { id: 'photo', fr: 'Affiche photo', en: 'Photo poster', style: 'photo', categories: ['visuals', 'social', 'ads'] },
]

export function Templates() {
  const lang = useUIStore((state) => state.lang)
  const navigate = useNavigate()
  const [group, setGroup] = useState<'all' | 'visuals'>('all')
  const [subgroup, setSubgroup] = useState<FilterId>('all')
  const [aspect, setAspect] = useState('poster-a3')
  const [design, setDesign] = useState<string | null>('event')
  const en = lang === 'en'
  const activeAspect = aspectOptions.find((option) => option.id === aspect) ?? aspectOptions[0]
  const filteredDesigns = useMemo(() => designs.filter((item) =>
    (group === 'all' || item.categories.includes(group)) && (subgroup === 'all' || item.categories.includes(subgroup)),
  ), [group, subgroup])
  const activeDesign = filteredDesigns.find((item) => item.id === design) ?? filteredDesigns[0]

  const selectFilters = (nextGroup: 'all' | 'visuals', nextSubgroup: FilterId) => {
    setGroup(nextGroup)
    setSubgroup(nextSubgroup)
    const nextDesigns = designs.filter((item) =>
      (nextGroup === 'all' || item.categories.includes(nextGroup)) && (nextSubgroup === 'all' || item.categories.includes(nextSubgroup)),
    )
    setDesign(nextDesigns[0]?.id ?? null)
  }
  const start = (template?: string) => {
    const query = new URLSearchParams({ format: activeAspect.id })
    if (template) query.set('template', template)
    navigate(`/creer?${query.toString()}`)
  }

  return <div className="page-wrap templates-page">
    <aside className="template-side" aria-label={en ? 'Template categories' : 'Catégories de modèles'}>
      <h2>{en ? 'Templates' : 'Modèles'}</h2>
      {modelGroups.map((item) => <button
        key={item.id}
        type="button"
        className={`template-side-link ${group === item.id ? 'is-active' : ''} ${!item.available ? 'is-unavailable' : ''}`}
        aria-pressed={item.available ? group === item.id : undefined}
        aria-disabled={!item.available || undefined}
        disabled={!item.available}
        title={!item.available ? (en ? 'Coming soon' : 'Bientôt disponible') : undefined}
        onClick={() => item.available && selectFilters(item.id as 'all' | 'visuals', 'all')}
      >{item[lang]}{!item.available && <span className="template-coming-soon">{en ? 'Soon' : 'Bientôt'}</span>}</button>)}
    </aside>
    <main className="template-main">
      <div className="template-toolbar">
        <div><div className="eyebrow">{subgroups.find((item) => item.id === subgroup)?.[lang] ?? (en ? 'All' : 'Tous')}</div><h1>{en ? 'Choose a template' : 'Choisir un modèle'}</h1></div>
        <div className="template-aspects" role="group" aria-label={en ? 'Canvas format' : 'Format du canvas'}>
          {aspectOptions.map((option) => <button key={option.id} type="button" className={aspect === option.id ? 'is-active' : ''} aria-pressed={aspect === option.id} onClick={() => setAspect(option.id)}>{option.label}</button>)}
        </div>
      </div>
      <div className="template-content">
        <nav className="template-subnav" aria-label={en ? 'Filter templates by type' : 'Filtrer les modèles par type'}>
          {subgroups.map((item) => <button key={item.id} type="button" className={subgroup === item.id ? 'is-active' : ''} aria-pressed={subgroup === item.id} onClick={() => selectFilters(group, item.id)}>{item[lang]}</button>)}
        </nav>
        <section className="template-gallery" aria-label={en ? 'Available templates' : 'Modèles disponibles'} aria-live="polite">
          {filteredDesigns.map((item) => <button key={item.id} type="button" className={`template-choice ${design === item.id ? 'is-selected' : ''}`} onClick={() => setDesign(item.id)} aria-pressed={design === item.id}>
            <span className={`template-art template-art-${item.style}`} aria-hidden="true"><i /><b /><em /></span>
            <span className="template-choice-name">{item[lang]}</span>
          </button>)}
          {filteredDesigns.length === 0 && <p className="template-empty" role="status">{en ? 'No templates in this category yet.' : 'Aucun modèle dans cette catégorie pour le moment.'}</p>}
        </section>
      </div>
      <footer className="template-footer">
        <span role="status" aria-live="polite">{activeDesign ? `${en ? 'Selected:' : 'Sélection :'} ${activeDesign[lang]} · ${activeAspect.label}` : (en ? 'Select a template to continue.' : 'Choisissez un modèle pour continuer.')}</span>
        <div><button type="button" className="template-blank" onClick={() => start()}>{en ? 'Blank page' : 'Page vierge'}</button><button type="button" className="template-use" disabled={!activeDesign} onClick={() => activeDesign && start(activeDesign.id)}><span>{en ? 'Use this template' : 'Utiliser ce modèle'}</span><Icon name="arrow" size={15} /></button></div>
      </footer>
      <p className="template-format-note">{en ? 'Your selected format and template will open as editable layers in the Studio.' : 'Le format et le modèle choisis seront ouverts dans le Studio sous forme de calques modifiables.'}</p>
    </main>
  </div>
}
