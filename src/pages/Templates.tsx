import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUIStore } from '../state/ui'
import { Icon } from '../components/ui/Icon'

const modelGroups = [
  { fr: 'Visuels', en: 'Visuals' },
  { fr: 'Logos', en: 'Logos' },
  { fr: 'Vidéos', en: 'Videos' },
  { fr: 'LogoMotion', en: 'LogoMotion' },
  { fr: 'Animation', en: 'Animation' },
  { fr: 'Interfaces', en: 'Interfaces' },
]
const subgroups = [
  { fr: 'Visuels', en: 'Visuals' },
  { fr: 'Flyers', en: 'Flyers' },
  { fr: 'Posts réseaux sociaux', en: 'Social posts' },
  { fr: 'Cartes', en: 'Cards' },
  { fr: 'Publicités', en: 'Ads' },
]
const aspectOptions = [
  { label: '3:4', id: 'poster-a3' },
  { label: '1:1', id: 'ig-post' },
  { label: '9:16', id: 'story' },
  { label: 'A5', id: 'flyer-a5' },
]
const designs = [
  { id: 'event', fr: 'Affiche événement', en: 'Event poster', style: 'event' },
  { id: 'minimal', fr: 'Affiche minimaliste', en: 'Minimal poster', style: 'minimal' },
  { id: 'type', fr: 'Affiche typographique', en: 'Typography poster', style: 'type' },
  { id: 'photo', fr: 'Affiche photo', en: 'Photo poster', style: 'photo' },
]

export function Templates() {
  const lang = useUIStore((state) => state.lang)
  const navigate = useNavigate()
  const [group, setGroup] = useState(0)
  const [subgroup, setSubgroup] = useState(0)
  const [aspect, setAspect] = useState('poster-a3')
  const [design, setDesign] = useState('event')
  const en = lang === 'en'
  const activeAspect = aspectOptions.find((option) => option.id === aspect) ?? aspectOptions[0]
  const activeDesign = designs.find((item) => item.id === design) ?? designs[0]
  const start = (template?: string) => navigate(`/creer?format=${activeAspect.id}${template ? `&template=${template}` : ''}`)
  return <div className="page-wrap templates-page">
    <aside className="template-side" aria-label={en ? 'Template categories' : 'Catégories de modèles'}>
      <h2>{en ? 'Templates' : 'Modèles'}</h2>
      <button className="template-side-link is-active">{en ? 'All templates' : 'Tous les modèles'}</button>
      {modelGroups.map((item, index) => <button key={item.fr} className={`template-side-link ${group === index ? 'is-active' : ''}`} onClick={() => setGroup(index)}>{item[lang]}</button>)}
    </aside>
    <main className="template-main">
      <div className="template-toolbar">
        <div><div className="eyebrow">{subgroups[subgroup][lang]}</div><h1>{en ? 'Choose a template' : 'Choisir un modèle'}</h1></div>
        <div className="template-aspects" role="group" aria-label={en ? 'Format' : 'Format'}>
          {aspectOptions.map((option) => <button key={option.id} className={aspect === option.id ? 'is-active' : ''} onClick={() => setAspect(option.id)}>{option.label}</button>)}
        </div>
      </div>
      <div className="template-content">
        <nav className="template-subnav" aria-label={en ? 'Template types' : 'Types de modèles'}>
          {subgroups.map((item, index) => <button key={item.fr} className={subgroup === index ? 'is-active' : ''} onClick={() => setSubgroup(index)}>{item[lang]}</button>)}
        </nav>
        <section className="template-gallery" aria-label={en ? 'Available templates' : 'Modèles disponibles'}>
          {designs.map((item) => <button key={item.id} className={`template-choice ${design === item.id ? 'is-selected' : ''}`} onClick={() => setDesign(item.id)} aria-pressed={design === item.id}>
            <span className={`template-art template-art-${item.style}`} aria-hidden="true"><i /><b /><em /></span>
            <span className="template-choice-name">{item[lang]}</span>
          </button>)}
        </section>
      </div>
      <footer className="template-footer">
        <span>{en ? 'Selected:' : 'Sélection :'} {activeDesign[lang]} · {activeAspect.label} · {en ? 'Aurora brand kit applied' : 'kit de marque Aurora appliqué'}</span>
        <div><button className="template-blank" onClick={() => start()}>{en ? 'Blank page' : 'Page vierge'}</button><button className="template-use" onClick={() => start(activeDesign.id)}><span>{en ? 'Use this template' : 'Utiliser ce modèle'}</span><Icon name="arrow" size={15} /></button></div>
      </footer>
      <p className="template-format-note">{en ? 'Need exact dimensions? Choose a format in the Studio after starting your design.' : 'Besoin de dimensions précises ? Choisissez un format dans le Studio après avoir commencé.'}</p>
    </main>
  </div>
}
