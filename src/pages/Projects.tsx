import { useState, useSyncExternalStore, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import typesData from '../registry/creation-types.json'
import { ProjectCard } from '../components/ui/ProjectCard'
import { Icon } from '../components/ui/Icon'
import { localize, translate } from '../i18n/useT'
import { useUIStore } from '../state/ui'
import { getProjectsSnapshot, subscribeProjects } from '../services/projectStore'

export function Projects() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'recent' | 'all'>('recent')
  const selected = params.get('type') ?? 'all'
  const projects = useSyncExternalStore(subscribeProjects, getProjectsSnapshot, getProjectsSnapshot)
  const filtered = (selected === 'all' ? projects : projects.filter((project) => project.typeId === selected))
    .filter((project) => project.title.toLocaleLowerCase(lang).includes(search.toLocaleLowerCase(lang)))
  const select = (id: string) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('type')
    else next.set('type', id)
    setParams(next, { replace: true })
  }
  return <div className="projects-layout">
    <aside className="projects-sidebar" aria-label={t('projects')}>
      <h2>{t('projects')}</h2>
      <nav aria-label={t('projectViews')}>
        <button className={`projects-side-item${view === 'recent' ? ' is-active' : ''}`} onClick={() => setView('recent')} aria-current={view === 'recent' ? 'page' : undefined}>{t('recent')}</button>
        <button className={`projects-side-item${view === 'all' ? ' is-active' : ''}`} onClick={() => setView('all')} aria-current={view === 'all' ? 'page' : undefined}>{t('allProjects')}</button>
      </nav>
    </aside>
    <section className="projects-main">
      <label className="project-search"><Icon name="search" size={18} /><span className="sr-only">{t('searchProjects')}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('searchProjects')} /></label>
      <h1>{view === 'recent' ? t('recent') : t('allProjects')}</h1>
      <div className="filter-row" role="group" aria-label={t('category')}>
        <button className={`filter-chip${selected === 'all' ? ' selected' : ''}`} onClick={() => select('all')}>{t('all')}</button>
        {typesData.createMenuTypeIds.map((id) => typesData.types.find((type) => type.id === id)).filter((type) => type !== undefined).map((type) => <button key={type.id} className={`filter-chip${selected === type.id ? ' selected' : ''}`} onClick={() => select(type.id)} style={{ '--type-accent': type.accent } as CSSProperties}>{localize(type.menu, lang)}</button>)}
      </div>
      {filtered.length ? <div className="project-grid">{filtered.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="empty-state"><span className="empty-icon"><Icon name="layers" size={24} /></span><h2>{t('projectsEmptyTitle')}</h2><p>{t('projectsEmptyBody')}</p></div>}
    </section>
  </div>
}
