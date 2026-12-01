import { Link } from 'react-router-dom'
import formatsData from '../registry/formats.json'
import { localize, translate } from '../i18n/useT'
import { useUIStore } from '../state/ui'
import { Icon } from '../components/ui/Icon'

export function Templates() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const formats = formatsData.formats.filter((format) => !('custom' in format && format.custom))
  return <div className="page-wrap">
    <div className="page-heading-row"><div><div className="eyebrow">{t('workspaceLabel')}</div><h1>{t('templates')}</h1><p>{t('tplSub')}</p></div><span className="count-pill">{formats.length} {t('formatsCount')}</span></div>
    <div className="template-grid">
      {formats.map((format) => {
        const ratio = format.w / format.h
        const previewWidth = ratio >= 1 ? 48 : Math.max(22, 48 * ratio)
        const previewHeight = ratio >= 1 ? Math.max(20, 48 / ratio) : 48
        return <Link to={`/creer?format=${format.id}`} key={format.id} className="format-card">
          <span className="format-preview"><i style={{ width: `${previewWidth}px`, height: `${previewHeight}px` }} /><span>{format.w} × {format.h}</span></span>
          <span className="format-name">{localize(format.name, lang)}</span><span className="format-size">{format.w} × {format.h} {format.unit}</span><Icon name="arrow" size={15} className="format-arrow" />
        </Link>
      })}
    </div>
  </div>
}
