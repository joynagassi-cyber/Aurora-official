import { useState, useSyncExternalStore, type CSSProperties, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import typesData from '../registry/creation-types.json'
import { Icon } from '../components/ui/Icon'
import { ProjectCard } from '../components/ui/ProjectCard'
import { localize, translate } from '../i18n/useT'
import { useUIStore } from '../state/ui'
import { getProjectsSnapshot, subscribeProjects } from '../services/projectStore'

export function Home() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const navigate = useNavigate()
  const [brief, setBrief] = useState('')
  const projects = useSyncExternalStore(subscribeProjects, getProjectsSnapshot, getProjectsSnapshot).slice(0, 4)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate('/creer', { state: { query: brief } })
  }
  return <div className="page-wrap home-page">
    <div className="home-glow" aria-hidden="true" />
    <section className="hero-block">
      <h1>{t('heroTitle')}</h1>
      <p className="hero-subtitle">{t('heroSub')}</p>
      <form className="hero-prompt" onSubmit={submit}>
        <Icon name="spark" size={20} />
        <input value={brief} onChange={(event) => setBrief(event.target.value)} placeholder={t('heroSearch')} aria-label={t('heroSearch')} />
        <button type="submit" aria-label={t('createProject')}><Icon name="arrow" size={18} /></button>
      </form>
    </section>
    <section className="section-block quick-section">
      <div className="section-heading"><h2>{t('quickStart')}</h2></div>
      <div className="quick-grid">
        {typesData.createMenuTypeIds.map((id) => typesData.types.find((type) => type.id === id)).filter((type) => type !== undefined).map((type) => <Link key={type.id} to={`/creer?type=${type.id}`} className="quick-card" style={{ '--type-accent': type.accent } as CSSProperties}>
          <span className="quick-card-icon"><Icon name={type.icon} size={20} /></span><span className="quick-card-copy"><strong>{localize(type.menu, lang)}</strong><small>{localize(type.desc, lang)}</small></span><Icon className="quick-chevron" name="arrow" size={15} />
        </Link>)}
      </div>
    </section>
    <section className="section-block recent-section">
      <div className="section-heading"><h2>{t('continueCreating')}</h2></div>
      <div className="project-grid home-project-grid">{projects.map((project) => <ProjectCard key={project.id} project={project} compact />)}</div>
    </section>
  </div>
}
