import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('prosa')
const STORAGE_KEY = 'toolbox.prosa.doc'

const STARTER = `# Prosa

Editor de **markdown** en vista dividida. Lo que escribís acá se
previsualiza al instante.

## Soporta GFM

- [x] Listas de tareas
- [x] Tablas
- [x] ~~Tachado~~

| Herramienta | Categoría |
| --- | --- |
| Prosa | Markdown |
| Pulso | Audio |

> El documento se guarda solo en tu navegador.

\`\`\`js
const saludo = 'hola desde la caja'
\`\`\`
`

export default function Prosa() {
  const [doc, setDoc] = useState(() => localStorage.getItem(STORAGE_KEY) ?? STARTER)
  const [tab, setTab] = useState('editor') // vista activa en mobile

  useEffect(() => {
    const id = setTimeout(() => localStorage.setItem(STORAGE_KEY, doc), 400)
    return () => clearTimeout(id)
  }, [doc])

  const words = doc.trim() ? doc.trim().split(/\s+/).length : 0

  const download = () => {
    const url = URL.createObjectURL(new Blob([doc], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'documento.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ToolShell tool={tool} full>
      <div className="toolbar" style={{ '--accent': tool.accent }}>
        <div className="toolbar__group tabswitch" role="tablist" aria-label="Vista">
          <button
            type="button"
            className="btn"
            role="tab"
            aria-selected={tab === 'editor'}
            onClick={() => setTab('editor')}
          >
            editor
          </button>
          <button
            type="button"
            className="btn"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
          >
            vista
          </button>
        </div>
        <span className="field">
          {words} palabras · {doc.length} caracteres
        </span>
        <span className="toolbar__spacer" />
        <button type="button" className="btn" onClick={() => setDoc(STARTER)}>
          ejemplo
        </button>
        <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(doc)}>
          copiar
        </button>
        <button type="button" className="btn btn--primary" onClick={download}>
          descargar .md
        </button>
      </div>
      <div className="workarea prosa" data-tab={tab} style={{ '--accent': tool.accent }}>
        <textarea
          className="prosa__editor"
          value={doc}
          onChange={(e) => setDoc(e.target.value)}
          aria-label="Documento markdown"
          spellCheck="false"
        />
        <div className="prosa__preview" aria-label="Previsualización">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{doc}</ReactMarkdown>
        </div>
      </div>
    </ToolShell>
  )
}
