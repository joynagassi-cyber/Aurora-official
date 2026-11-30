import { Link } from 'react-router-dom'
import typesData from '../../registry/creation-types.json'
import formatsData from '../../registry/formats.json'
import { localize, translate } from '../../i18n/useT'
import { useUIStore } from '../../state/ui'
import { Icon } from './Icon'
import type { Project } from '../../types'

const swatches = ['thumb-violet', 'thumb-blue', 'thumb-rose', 'thumb-lime']

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const lang = useUIStore((state) => state.lang)
  const type = typesData.types.find((item) => item.id === project.typeId)
  const format = formatsData.formats.find((item) => item.id === project.formatId)
  const typeLabel = type ? localize(type.menu, lang) : ''
  const isSimulated = project.id.startsWith('demo-')
  const updatedAt = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' }).format(new Date(project.updatedAt))
  return <Link to={`/e/${project.typeId}/${project.id}`} className={`project-card${compact ? ' project-card-compact' : ''}`} data-simulated={isSimulated ? 'true' : undefined}>
    <div className={`project-thumb ${swatches[(project.thumbSeed - 1) % swatches.length]}`}>
      <div className="thumb-art"><span /><i /><b /></div>
      {format && <span className="thumb-format">{format.w} × {format.h}</span>}
      <span className="thumb-open"><Icon name="arrow" size={16} /></span>
    </div>
    <div className="project-meta">
      <span className="project-title">{project.title}{isSimulated && translate(lang, 'simulated')}</span>
      <span className="project-sub"><span>{typeLabel}</span><span className="meta-dot">·</span><span>{translate(lang, 'updated')} {updatedAt}</span></span>
    </div>
  </Link>
}
