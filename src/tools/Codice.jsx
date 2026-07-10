import { useState, useEffect } from 'react'
import * as monaco from 'monaco-editor'
import { loader, Editor } from '@monaco-editor/react'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker'
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('codice')

// Monaco bundleado localmente: sin CDN, funciona offline.
self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') return new jsonWorker()
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker()
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker()
    if (label === 'typescript' || label === 'javascript') return new tsWorker()
    return new editorWorker()
  },
}
loader.config({ monaco })

const LANGS = {
  javascript: { ext: 'js', starter: `// Códice — el motor de VS Code, en la caja\nfunction saludar(nombre) {\n  return \`hola, \${nombre}!\`\n}\n\nconsole.log(saludar('caja de herramientas'))\n` },
  typescript: { ext: 'ts', starter: `type Herramienta = {\n  nombre: string\n  categoria: string\n}\n\nconst pulso: Herramienta = {\n  nombre: 'Pulso',\n  categoria: 'audio',\n}\n` },
  python: { ext: 'py', starter: `def saludar(nombre: str) -> str:\n    return f"hola, {nombre}!"\n\nprint(saludar("caja de herramientas"))\n` },
  html: { ext: 'html', starter: `<!doctype html>\n<html>\n  <body>\n    <h1>toolbox_</h1>\n  </body>\n</html>\n` },
  css: { ext: 'css', starter: `:root {\n  --brass: #d9a05b;\n}\n\n.caja {\n  color: var(--brass);\n}\n` },
  json: { ext: 'json', starter: `{\n  "nombre": "toolbox",\n  "herramientas": 6\n}\n` },
  markdown: { ext: 'md', starter: `# Códice\n\nEditor de código con **Monaco**.\n` },
}

const STORAGE_KEY = 'toolbox.codice'

function defineTheme(m) {
  m.editor.defineTheme('toolbox-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '7a8f86', fontStyle: 'italic' },
      { token: 'keyword', foreground: '5bc0eb' },
      { token: 'string', foreground: 'e8a24b' },
      { token: 'number', foreground: 'f25f5c' },
      { token: 'type', foreground: '8bd450' },
    ],
    colors: {
      'editor.background': '#0a0f0e',
      'editor.lineHighlightBackground': '#16211d',
      'editorLineNumber.foreground': '#4d5f58',
      'editorCursor.foreground': '#d9a05b',
      'editor.selectionBackground': '#2c3a35',
    },
  })
}

export default function Codice() {
  const [saved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    } catch {
      return {}
    }
  })
  const [lang, setLang] = useState(saved.lang ?? 'javascript')
  const [code, setCode] = useState(saved.code ?? LANGS[saved.lang ?? 'javascript'].starter)

  useEffect(() => {
    const id = setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang, code })), 400)
    return () => clearTimeout(id)
  }, [lang, code])

  const changeLang = (next) => {
    setLang(next)
    setCode(LANGS[next].starter)
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `codice.${LANGS[lang].ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ToolShell tool={tool} full>
      <div className="toolbar" style={{ '--accent': tool.accent }}>
        <label className="field">
          lenguaje
          <select value={lang} onChange={(e) => changeLang(e.target.value)}>
            {Object.keys(LANGS).map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <span className="field">{code.split('\n').length} líneas</span>
        <span className="toolbar__spacer" />
        <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(code)}>
          copiar
        </button>
        <button type="button" className="btn btn--primary" onClick={download}>
          descargar .{LANGS[lang].ext}
        </button>
      </div>
      <div className="workarea codice">
        <Editor
          height="100%"
          language={lang}
          value={code}
          onChange={(v) => setCode(v ?? '')}
          beforeMount={defineTheme}
          theme="toolbox-dark"
          loading={<div className="loader">cargando editor…</div>}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            padding: { top: 14 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </ToolShell>
  )
}
