import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from './Icon'
import { useUIStore } from '../../state/ui'
import { localize, translate } from '../../i18n/useT'
import typesData from '../../registry/creation-types.json'

const options = typesData.createMenuTypeIds.map((id) => typesData.types.find((type) => type.id === id)).filter((type) => type !== undefined)

export function CreateMenu({ open, onClose, mobile = false }: { open: boolean; onClose: () => void; mobile?: boolean }) {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const navigate = useNavigate()
  const [request, setRequest] = useState('')
  const menuRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!open) return
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (mobile) menuRef.current?.querySelector<HTMLInputElement>('input')?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onClose(); return }
      if (!mobile || event.key !== 'Tab' || !menuRef.current) return
      const focusable = [...menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled)')]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus()
    }
  }, [open, mobile, onClose])
  if (!open) return null
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate('/creer', { state: { query: request } })
    onClose()
  }
  return <>
    {mobile && <button className="create-menu-backdrop" aria-label={t('close')} onClick={onClose} />}
    <section ref={menuRef} id={mobile ? 'mobile-create-menu' : 'create-menu'} className={`create-menu${mobile ? ' create-menu-mobile' : ''}`} aria-label={t('createMenuTitle')} role={mobile ? 'dialog' : undefined} aria-modal={mobile ? true : undefined}>
      <h2 className="create-menu-heading">{t('createMenuTitle')}</h2>
      <form className="create-agent-field" onSubmit={submit}>
        <label className="sr-only" htmlFor={mobile ? 'mobile-agent-request' : 'agent-request'}>{t('agentPlaceholder')}</label>
        <Icon name="spark" size={18} />
        <input id={mobile ? 'mobile-agent-request' : 'agent-request'} value={request} onChange={(event) => setRequest(event.target.value)} placeholder={t('agentPlaceholder')} />
        <button type="submit" aria-label={t('sendToAgent')}><Icon name="arrow" size={17} /></button>
      </form>
      <h3 className="create-menu-subheading">{t('chooseType')}</h3>
      <nav className="create-menu-options" aria-label={t('chooseType')}>
        {options.map((option) => <Link key={option.id} to={`/creer?type=${option.id}`} onClick={onClose} className="create-menu-option">
          <span className="type-icon"><Icon name={option.icon} size={22} /></span>
          <span><strong>{localize(option.menu, lang)}</strong><small>{localize(option.desc, lang)}</small></span>
        </Link>)}
      </nav>
      <Link to="/modeles" onClick={onClose} className="create-menu-templates">{t('startFromTemplate')} <span aria-hidden="true">→</span></Link>
    </section>
  </>
}
