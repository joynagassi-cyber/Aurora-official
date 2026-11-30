import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { useSyncExternalStore } from 'react'
import { AppShell } from './shell/AppShell'
import { Home } from './pages/Home'
import { Projects } from './pages/Projects'
import { Templates } from './pages/Templates'
import { Brand } from './pages/Brand'
import { localize, translate } from './i18n/useT'
import { useUIStore } from './state/ui'
import typesData from './registry/creation-types.json'
import { getProjectsSnapshot, subscribeProjects } from './services/projectStore'
import { Icon } from './components/ui/Icon'

function ComingSoon({ label }: { label: string }) {
  const lang = useUIStore((state) => state.lang)
  return <div className="placeholder-view"><span className="placeholder-icon"><Icon name="spark" size={24} /></span><p className="eyebrow">{label}</p><h1>{translate(lang, 'notReady')}</h1><Link to="/" className="text-link">{translate(lang, 'back')}</Link></div>
}

function CreateRoute() {
  const lang = useUIStore((state) => state.lang)
  return <ComingSoon label={translate(lang, 'createTitle')} />
}

function EditorRoute() {
  const { typeId = '', projectId = '' } = useParams()
  const lang = useUIStore((state) => state.lang)
  const projects = useSyncExternalStore(subscribeProjects, getProjectsSnapshot, getProjectsSnapshot)
  const project = projects.find((item) => item.id === projectId)
  const type = typesData.types.find((item) => item.id === typeId)
  if (!project || !type) return <ComingSoon label={translate(lang, 'openProject')} />
  return <div className="placeholder-view editor-placeholder">
    <Link to="/projets" className="text-link"><Icon name="arrow" size={15} />{translate(lang, 'backProjects')}</Link>
    <span className="placeholder-icon" style={{ '--type-accent': type.accent } as CSSProperties}><Icon name={type.icon} size={24} /></span>
    <p className="eyebrow">{localize(type.menu, lang)}</p><h1>{project.title}</h1><p>{translate(lang, 'notReady')}</p>
  </div>
}

export function App() {
  return <Routes>
    <Route element={<AppShell />}>
      <Route path="/" element={<Home />} />
      <Route path="/projets" element={<Projects />} />
      <Route path="/modeles" element={<Templates />} />
      <Route path="/marque" element={<Brand />} />
      <Route path="/creer" element={<CreateRoute />} />
      <Route path="/e/:typeId/:projectId" element={<EditorRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
}
