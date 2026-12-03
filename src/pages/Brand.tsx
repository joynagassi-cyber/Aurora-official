import { useUIStore } from '../state/ui'

const palette = [
  { key: 'Cyan', en: 'Cyan', token: 'cyan', hex: '#47D6FB' },
  { key: 'Azur', en: 'Azure', token: 'azure', hex: '#3195FB' },
  { key: 'Bleu', en: 'Blue', token: 'blue', hex: '#365FF7' },
  { key: 'Indigo', en: 'Indigo', token: 'indigo', hex: '#6648F7' },
  { key: 'Violet', en: 'Violet', token: 'violet', hex: '#A452F9' },
  { key: 'Magenta', en: 'Magenta', token: 'magenta', hex: '#DA62F7' },
  { key: 'Rose', en: 'Pink', token: 'pink', hex: '#FA78BD' },
  { key: 'Orange', en: 'Orange', token: 'orange', hex: '#FBB154' },
]

export function Brand() {
  const lang = useUIStore((state) => state.lang)
  const en = lang === 'en'
  return <div className="page-wrap brand-page">
    <header className="brand-page-heading">
      <img src="/assets/brand/aurora-mark-128.png" alt="" />
      <div><h1>Aurora</h1><p>{en ? 'Brand details' : 'Détails de marque'}</p></div>
    </header>

    <section className="brand-showcase brand-palette" aria-labelledby="brand-palette-title">
      <div className="brand-section-label" id="brand-palette-title">{en ? 'SIGNATURE GRADIENT' : 'DÉGRADÉ SIGNATURE'}</div>
      <div className="brand-gradient-swatch" role="img" aria-label={en ? 'Aurora signature gradient' : 'Dégradé signature Aurora'} />
      <div className="brand-colors">
        {palette.map(({ key, en: englishName, token, hex }) => <div className="brand-color" key={hex}>
          <span style={{ background: `var(--au-aurora-${token})` }} />
          <strong>{en ? englishName : key}</strong>
          <code>{hex}</code>
        </div>)}
      </div>
    </section>

    <div className="brand-showcase-grid">
      <section className="brand-showcase brand-logo-showcase">
        <div className="brand-section-label">{en ? 'LOGO HALO' : 'HALO DU LOGO'}</div>
        <div className="brand-logo-pair">
          <figure><div className="brand-logo-stage"><img src="/assets/brand/aurora-mark-512.png" alt={en ? 'Aurora mark without halo' : 'Logo Aurora sans halo'} /></div><figcaption>{en ? 'Without halo' : 'Sans halo'}</figcaption></figure>
          <figure><div className="brand-logo-stage brand-logo-halo"><img src="/assets/brand/aurora-mark-512.png" alt={en ? 'Aurora mark with halo' : 'Logo Aurora avec halo'} /></div><figcaption>{en ? 'White + violet halo' : 'Halo blanc + violet'}</figcaption></figure>
        </div>
      </section>

      <section className="brand-showcase brand-type-showcase">
        <div className="brand-section-label">{en ? 'TYPOGRAPHY · INTER' : 'TYPOGRAPHIE · INTER'}</div>
        <p className="brand-type-hero">{en ? 'What do you want to create?' : 'Que voulez-vous créer ?'}</p>
        <p className="brand-type-heading">{en ? 'Section heading · 24 / 700' : 'Titre de section · 24 / 700'}</p>
        <p className="brand-type-body">{en ? 'Body text · 14 / 500, line-height 1.5' : 'Texte courant · 14 / 500, interlignage 1,5'}</p>
        <p className="brand-type-caption">{en ? 'LABEL · 11 / 650 · +12%' : 'ÉTIQUETTE · 11 / 650 · +12 %'}</p>
      </section>

      <section className="brand-showcase brand-surfaces-showcase">
        <div className="brand-section-label">{en ? 'SOLID SURFACES · NO GLASS' : 'SURFACES PLEINES · SANS VERRE'}</div>
        <div className="brand-surfaces-examples">
          <div className="brand-surface">{en ? 'Opaque panel · #12121B' : 'Panneau opaque · #12121B'}</div>
          <div className="brand-surface brand-surface-gradient"><span>{en ? 'Aurora gradient · full coverage' : 'Dégradé Aurora · couverture complète'}</span></div>
          <div className="brand-surface brand-surface-inset">{en ? 'Deep surface · #08080D' : 'Surface profonde · #08080D'}</div>
        </div>
      </section>
    </div>
  </div>
}
