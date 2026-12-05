import { useRef, useState } from 'react'
import { translate } from '../../i18n/useT'
import { useUIStore } from '../../state/ui'
import {
  describeProject,
  openProjectContainer,
  saveProjectContainer,
  type OpenedProject,
} from '../../engines/project-file'

type Status =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; errors: string[] }
  | { kind: 'open'; project: OpenedProject; fileName: string }

export function ProjectContainerPanel() {
  const lang = useUIStore((state) => state.lang)
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const open = async (file: File) => {
    setStatus({ kind: 'loading' })
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const result = openProjectContainer(bytes)
      setStatus(result.ok
        ? { kind: 'open', project: result.project, fileName: file.name }
        : { kind: 'error', errors: result.errors })
    } catch (error) {
      setStatus({ kind: 'error', errors: [(error as Error).message] })
    }
  }

  const download = () => {
    if (status.kind !== 'open' || status.project.readOnly) return
    const saved = saveProjectContainer(status.project)
    const url = URL.createObjectURL(new Blob([saved.bytes as BlobPart], { type: 'application/zip' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = saved.fileName
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return <section className="container-panel" aria-labelledby="container-panel-title">
    <div className="container-panel-head">
      <h2 id="container-panel-title">{t('containerTitle')}</h2>
      <p className="container-panel-hint">{t('containerHint')}</p>
    </div>
    <div className="container-panel-actions">
      <input
        ref={inputRef}
        type="file"
        accept=".miracraft,application/zip"
        className="container-file-input"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void open(file)
          event.target.value = ''
        }}
      />
      <button type="button" className="filter-chip" onClick={() => inputRef.current?.click()}>
        {t('containerChoose')}
      </button>
      {status.kind === 'open' && !status.project.readOnly && (
        <button type="button" className="filter-chip selected" onClick={download}>{t('containerDownload')}</button>
      )}
    </div>

    {status.kind === 'loading' && <p className="container-panel-note">{t('containerLoading')}</p>}

    {status.kind === 'error' && <div className="container-panel-block" role="alert">
      <h3>{t('containerErrors')}</h3>
      <ul>{status.errors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}</ul>
    </div>}

    {status.kind === 'open' && <>
      <p className="container-panel-note">
        <strong>{status.fileName}</strong> · {(status.project.bytes / 1024).toFixed(1)} Ko
        {status.project.readOnly && <> · <span className="container-badge">{t('containerReadOnly')}</span></>}
      </p>
      <table className="container-panel-table">
        <tbody>
          {describeProject(status.project.manifest).map((row) => (
            <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>
          ))}
        </tbody>
      </table>
      {status.project.warnings.length > 0 && <div className="container-panel-block">
        <h3>{t('containerWarnings')}</h3>
        <ul>{status.project.warnings.map((warning, index) => <li key={`${index}-${warning}`}>{warning}</li>)}</ul>
      </div>}
      <ul className="container-panel-files">
        {[...status.project.files.keys()].map((path) => <li key={path}><code>{path}</code></li>)}
      </ul>
    </>}
  </section>
}
