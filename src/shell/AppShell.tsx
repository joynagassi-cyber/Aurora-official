import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useUIStore } from '../state/ui'
import { translate } from '../i18n/useT'
import { Icon } from '../components/ui/Icon'
import { Rail, MobileTabbar } from './Rail'

export function AppShell() {
  const lang = useUIStore((state) => state.lang)
  const toggleLang = useUIStore((state) => state.toggleLang)
  const location = useLocation()
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const key = location.pathname === '/projets' ? 'projects' : location.pathname === '/modeles' ? 'templates' : location.pathname === '/marque' ? 'brand' : 'home'
  return <div className="app-shell min-h-screen bg-au-night text-au-night-text">
    <Rail />
    <div className="app-main">
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label={translate(lang, 'appHomeLabel')}><img className="brand-mark" src="/assets/brand/aurora-mark-64.png" alt="" /><span className="sr-only">{translate(lang, 'appName')}</span></Link>
        <div className="topbar-actions">
          <span className="workspace-name">{translate(lang, 'workspaceLabel')}</span>
          <button className="language-switch" onClick={toggleLang} aria-label={translate(lang, 'switchLanguage')} title={translate(lang, 'language')}><Icon name="globe" size={16} /><span>{lang.toUpperCase()}</span></button>
        </div>
      </header>
      <main className="page-content" key={key}><Outlet /></main>
      <MobileTabbar />
    </div>
  </div>
}
