import { Icon } from '../components/ui/Icon'
import { translate } from '../i18n/useT'
import { useUIStore } from '../state/ui'

const sections = [
  { key: 'brandLogos', description: 'brandLogosP', icon: 'image' },
  { key: 'brandColors', description: 'brandColorsP', icon: 'palette' },
  { key: 'brandFonts', description: 'brandFontsP', icon: 'type' },
  { key: 'brandVoice', description: 'brandVoiceP', icon: 'mic' },
  { key: 'brandMedia', description: 'brandMediaP', icon: 'upload' },
] as const

export function Brand() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  return <div className="page-wrap">
    <div className="page-heading-row"><div><div className="eyebrow">{t('workspaceLabel')}</div><h1>{t('brand')}</h1><p>{t('brandSub')}</p></div><span className="brand-avatar"><img src="/assets/brand/aurora-mark-64.png" alt="" /></span></div>
    <div className="brand-intro"><div className="brand-intro-icon"><Icon name="brand" size={22} /></div><div><h2>{t('myBrand')}</h2><p>{t('brandEmpty')}</p></div><span className="status-soon">{t('soon')}</span></div>
    <div className="brand-grid">
      {sections.map((section, index) => <article className="brand-card" key={section.key}>
        <div className={`brand-card-icon brand-accent-${index}`}><Icon name={section.icon} size={20} /></div>
        <h2>{t(section.key)}</h2><p>{t(section.description)}</p><span className="brand-card-status">{t('soon')}</span>
      </article>)}
    </div>
  </div>
}
