import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import placesData from '../registry/places.json'
import { useUIStore } from '../state/ui'
import { localize, translate } from '../i18n/useT'
import { Icon } from '../components/ui/Icon'
import { CreateMenu } from '../components/ui/CreateMenu'

export function Rail() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); buttonRef.current?.focus() }
    }
    const closeOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('pointerdown', closeOutside) }
  }, [menuOpen])
  return <>
    <aside className="rail" aria-label={t('mainNavigation')}>
      <Link to="/" className="rail-brand" aria-label={t('appHomeLabel')}><img src="/assets/brand/aurora-mark-64.png" alt="" /></Link>
      <button ref={buttonRef} className="rail-create" onClick={() => setMenuOpen((open) => !open)} aria-label={localize(placesData.createAction.label, lang)} aria-expanded={menuOpen} aria-controls="create-menu">
        <span className="rail-create-icon"><Icon name="plus" size={22} /></span><span>{localize(placesData.createAction.label, lang)}</span>
      </button>
      <nav className="rail-nav">
        {placesData.places.map((place) => <NavLink key={place.id} to={place.route} end={place.route === '/'} className={({ isActive }) => `rail-link${isActive ? ' is-active' : ''}`} aria-label={localize(place.label, lang)}>
          {({ isActive }) => <><span className="rail-icon"><Icon name={place.icon} active={isActive} /></span><span>{localize(place.label, lang)}</span></>}
        </NavLink>)}
      </nav>
    </aside>
    <div ref={menuRef}><CreateMenu open={menuOpen} onClose={closeMenu} /></div>
  </>
}

export function MobileTabbar() {
  const lang = useUIStore((state) => state.lang)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const tabs = placesData.mobileTabbar
  const labels = Object.fromEntries(placesData.places.map((place) => [place.id, localize(place.label, lang)])) as Record<string, string>
  return <>
    <nav className="mobile-tabbar" aria-label={translate(lang, 'mobileNavigation')}>
      {tabs.map((id) => id === 'create' ? <button className="mobile-create" key={id} onClick={() => setMenuOpen((open) => !open)} aria-label={translate(lang, 'create')} aria-expanded={menuOpen} aria-controls="mobile-create-menu"><span><Icon name="plus" size={22} /></span><small>{translate(lang, 'create')}</small></button> : (() => {
        const place = placesData.places.find((item) => item.id === id)
        if (!place) return null
        return <NavLink key={id} to={place.route} end={place.route === '/'} className={({ isActive }) => `mobile-tab${isActive ? ' is-active' : ''}`} aria-label={labels[id]}><span className="mobile-tab-icon"><Icon name={place.icon} size={22} /></span><small>{labels[id]}</small></NavLink>
      })())}
    </nav>
    <CreateMenu open={menuOpen} onClose={closeMenu} mobile />
  </>
}
