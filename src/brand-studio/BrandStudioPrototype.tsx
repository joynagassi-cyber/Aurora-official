import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Icon } from '../miracraft-icons'
import './brand-studio-prototype.css'

const BrandAgentChat = lazy(() => import('./BrandAgentChat').then((module) => ({ default: module.BrandAgentChat })))
type Theme = 'oled' | 'light'
type Align = 'left' | 'center' | 'right'
type BrandPrefs = { theme: Theme; composerAlign: Align; canvasAlign: Align; width: number; height: number }
const prefsKey = 'miracraft-brand-studio-view-v1'
const defaults: BrandPrefs = { theme: 'oled', composerAlign: 'center', canvasAlign: 'center', width: 1080, height: 1350 }
const alignText: Record<Align, string> = { left: 'Gauche', center: 'Centre', right: 'Droite' }

function loadPrefs(): BrandPrefs {
  try {
    const value = JSON.parse(localStorage.getItem(prefsKey) || '{}') as Partial<BrandPrefs>
    return { ...defaults, ...value,
      theme: value.theme === 'light' ? 'light' : 'oled',
      composerAlign: value.composerAlign === 'left' || value.composerAlign === 'right' ? value.composerAlign : 'center',
      canvasAlign: value.canvasAlign === 'left' || value.canvasAlign === 'right' ? value.canvasAlign : 'center',
      width: Number.isFinite(value.width) ? Math.max(1, Math.min(1000000, Number(value.width))) : defaults.width,
      height: Number.isFinite(value.height) ? Math.max(1, Math.min(1000000, Number(value.height))) : defaults.height,
    }
  } catch { return defaults }
}

function AlignmentButtons({ label, value, onChange }: { label: string; value: Align; onChange: (value: Align) => void }) {
  return <div className="brand-align-setting"><span>{label}</span><div role="group" aria-label={label} className="brand-segment">
    {(['left', 'center', 'right'] as const).map((align) => <button type="button" key={align} aria-pressed={value === align} onClick={() => onChange(align)}>{alignText[align]}</button>)}
  </div></div>
}

export function BrandStudioPrototype({ onBack }: { onBack: () => void }) {
  const [prefs, setPrefs] = useState<BrandPrefs>(loadPrefs)
  const [tab, setTab] = useState<'brief' | 'canvas'>('brief')
  const [agentStatus, setAgentStatus] = useState<'checking' | 'ready' | 'unavailable'>('checking')
  const [sizeInput, setSizeInput] = useState(() => { const value = loadPrefs(); return { width: String(value.width), height: String(value.height) } })
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
    let disposed = false
    fetch('/api/copilotkit/info').then((response) => { if (!disposed) setAgentStatus(response.ok ? 'ready' : 'unavailable') }).catch(() => { if (!disposed) setAgentStatus('unavailable') })
    return () => { disposed = true }
  }, [])
  useEffect(() => { try { localStorage.setItem(prefsKey, JSON.stringify(prefs)) } catch { /* optional local preferences */ } }, [prefs])

  const setDimension = (key: 'width' | 'height', text: string) => setSizeInput((value) => ({ ...value, [key]: text }))
  const commitDimension = (key: 'width' | 'height') => {
    const parsed = Number(sizeInput[key])
    if (!Number.isFinite(parsed) || !sizeInput[key].trim()) {
      setSizeInput((value) => ({ ...value, [key]: String(prefs[key]) }))
      return
    }
    const value = Math.max(1, Math.min(1000000, Math.round(parsed)))
    setPrefs((current) => ({ ...current, [key]: value }))
    setSizeInput((current) => ({ ...current, [key]: String(value) }))
  }
  const setOrientation = (orientation: 'portrait' | 'landscape') => {
    const isPortrait = prefs.height >= prefs.width
    if ((orientation === 'portrait' && isPortrait) || (orientation === 'landscape' && !isPortrait)) return
    const next = { ...prefs, width: prefs.height, height: prefs.width }
    setPrefs(next)
    setSizeInput({ width: String(next.width), height: String(next.height) })
  }
  const previewRatio = prefs.width / prefs.height
  const previewWidth = Math.min(620, 560 * previewRatio)
  const horizontalAlign = prefs.canvasAlign === 'left' ? 'flex-start' : prefs.canvasAlign === 'right' ? 'flex-end' : 'center'

  return <div className="brand-prototype" data-brand-theme={prefs.theme} data-composer-align={prefs.composerAlign}>
    <header className="brand-prototype-header">
      <button type="button" className="ibtn" onClick={onBack} aria-label="Retour aux studios"><Icon name="x-back" /></button>
      <div className="brand-project-title"><span>Brand Studio · brief et création</span><h1 ref={headingRef} tabIndex={-1}>Votre marque, avec l’agent</h1></div>
      <div className="brand-header-controls">
        <div className="brand-theme-picker" role="group" aria-label="Apparence du Brand Studio">
          <button type="button" aria-pressed={prefs.theme === 'oled'} onClick={() => setPrefs((current) => ({ ...current, theme: 'oled' }))}>OLED</button>
          <button type="button" aria-pressed={prefs.theme === 'light'} onClick={() => setPrefs((current) => ({ ...current, theme: 'light' }))}>Clair</button>
        </div>
        <span className={`brand-agent-status ${agentStatus}`} role="status"><i />{agentStatus === 'checking' ? 'Connexion…' : agentStatus === 'ready' ? 'Agent connecté' : 'Agent hors ligne'}</span>
      </div>
    </header>
    <div className="brand-prototype-banner"><strong>Un échange, pas un formulaire.</strong><span>Décris ton besoin avec tes mots ; l’agent doit s’adapter à ce que tu veux créer.</span></div>
    <nav className="brand-workspace-tabs" aria-label="Espace Brand">
      <button type="button" aria-current={tab === 'brief' ? 'page' : undefined} className={tab === 'brief' ? 'active' : ''} onClick={() => setTab('brief')}>Brief avec l’agent</button>
      <button type="button" aria-current={tab === 'canvas' ? 'page' : undefined} className={tab === 'canvas' ? 'active' : ''} onClick={() => setTab('canvas')}>Charte graphique · canvas</button>
    </nav>
    {tab === 'brief' ? <main className="brand-conversation-layout">
      <section className="brand-conversation-panel" aria-label="Conversation avec l’agent de marque">
        <div className="brand-agent-welcome">
          <span className="brand-eyebrow">BRAND STUDIO · BRIEF CONVERSATIONNEL</span>
          <h2>Commençons par ce qui vous amène.</h2>
          <p>Pas besoin de connaître le vocabulaire du branding ni d’avoir toutes les réponses. Racontez votre activité ou votre idée comme vous le feriez à une personne qui vous aide.</p>
          <div className="brand-chat-example"><span>Exemples de départ</span><p>« Je vends des beignets le week-end et j’aimerais que les gens me reconnaissent sur WhatsApp. »</p><p>« J’ai déjà un logo, mais il ne correspond plus à mon activité. »</p></div>
        </div>
        {agentStatus === 'ready' ? <div className="brand-copilot-host" data-align={prefs.composerAlign}><Suspense fallback={<p role="status">Chargement de la conversation…</p>}><BrandAgentChat /></Suspense></div> : <div className="brand-agent-unavailable" role="status"><Icon name="help" /><div><strong>{agentStatus === 'checking' ? 'Vérification de la connexion…' : 'La conversation IA n’est pas connectée dans cet environnement.'}</strong><p>{agentStatus === 'checking' ? 'Aucun message ne sera envoyé avant confirmation.' : 'Le runtime reste désactivé tant que l’authentification, l’isolation des conversations et les quotas ne sont pas configurés. Les réponses ne sont pas simulées.'}</p></div></div>}
        <AlignmentButtons label="Alignement du champ de saisie" value={prefs.composerAlign} onChange={(composerAlign) => setPrefs((current) => ({ ...current, composerAlign }))} />
      </section>
      <aside className="brand-brief-panel"><p className="brand-eyebrow">LE BRIEF SE CONSTRUIT ENSEMBLE</p><h3>Pas de cases obligatoires</h3><p>L’agent approfondit uniquement ce qui est utile :</p><ul><li>activité et offre ;</li><li>personnes et contexte visés ;</li><li>ce que l’identité doit permettre ;</li><li>supports, éléments existants et contraintes ;</li><li>ce qui est su ou reste à décider.</li></ul><div className="brand-human-control"><strong>Avant toute piste visuelle</strong><p>L’agent reformule les informations, distingue les faits des hypothèses et te laisse corriger le brief.</p></div><p className="brand-local-note">Évite de partager des informations confidentielles ou des données de clients.</p></aside>
    </main> : <main className="brand-canvas-workspace">
      <div className="brand-canvas-toolbar"><div><p className="brand-eyebrow">CHARTE GRAPHIQUE · ESPACE DE TRAVAIL</p><h2>Une page, à vos dimensions.</h2></div><div className="brand-orientation" role="group" aria-label="Orientation de la page"><button type="button" aria-pressed={prefs.height >= prefs.width} onClick={() => setOrientation('portrait')}><i className="portrait" />Verticale</button><button type="button" aria-pressed={prefs.width > prefs.height} onClick={() => setOrientation('landscape')}><i className="landscape" />Horizontale</button></div></div>
      <div className="brand-canvas-sizebar"><span>Dimensions <small>px · modifiables librement</small></span><label>Largeur <input aria-label="Largeur de la page en pixels" type="number" min={1} max={1000000} value={sizeInput.width} onChange={(event) => setDimension('width', event.target.value)} onBlur={() => commitDimension('width')} /></label><span>×</span><label>Hauteur <input aria-label="Hauteur de la page en pixels" type="number" min={1} max={1000000} value={sizeInput.height} onChange={(event) => setDimension('height', event.target.value)} onBlur={() => commitDimension('height')} /></label><AlignmentButtons label="Alignement du contenu" value={prefs.canvasAlign} onChange={(canvasAlign) => setPrefs((current) => ({ ...current, canvasAlign }))} /></div>
      <div className="brand-canvas-stage"><p>Aperçu à l’échelle · {prefs.width} × {prefs.height} px</p><div className="brand-artboard" style={{ width: `min(100%, ${previewWidth}px)`, aspectRatio: `${prefs.width} / ${prefs.height}`, alignItems: horizontalAlign, textAlign: prefs.canvasAlign } as CSSProperties}><div><span>IDENTITÉ DE MARQUE</span><strong>Votre brief confirmé<br />donnera forme à cette page.</strong><p>Nom, signature, palette et éléments de charte seront placés ici après l’échange avec l’agent.</p></div><small>Page de travail · contenu non généré</small></div></div>
      <p className="brand-canvas-note">Dimensions initiales : 1080 × 1350 px. Change l’orientation ou saisis tes dimensions ; l’aperçu s’adapte.</p>
    </main>}
  </div>
}
