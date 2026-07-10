import { useState, useRef } from 'react'
import { PDFDocument, degrees } from 'pdf-lib'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('folio')

function downloadPdf(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

// "1-3,5,9-10" -> índices 0-based, validados contra el total
function parseRange(text, total) {
  const out = new Set()
  for (const part of text.split(',')) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
    if (!m) continue
    const a = Number(m[1])
    const b = m[2] ? Number(m[2]) : a
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
      if (i >= 1 && i <= total) out.add(i - 1)
    }
  }
  return [...out].sort((x, y) => x - y)
}

function FilePicker({ id, multiple, label, onFiles }) {
  const inputRef = useRef(null)
  return (
    <>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="application/pdf"
        multiple={multiple}
        className="visually-hidden"
        onChange={(e) => {
          onFiles([...e.target.files])
          e.target.value = ''
        }}
      />
      <button type="button" className="btn" onClick={() => inputRef.current?.click()}>
        {label}
      </button>
    </>
  )
}

async function loadDoc(file) {
  return PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
}

function MergeCard() {
  const [items, setItems] = useState([]) // {file, pages}
  const [status, setStatus] = useState('')

  const add = async (files) => {
    const loaded = []
    for (const file of files) {
      try {
        const doc = await loadDoc(file)
        loaded.push({ file, pages: doc.getPageCount() })
      } catch {
        setStatus(`no pude leer ${file.name}`)
      }
    }
    setItems((prev) => [...prev, ...loaded])
  }

  const merge = async () => {
    setStatus('combinando…')
    const out = await PDFDocument.create()
    for (const { file } of items) {
      const src = await loadDoc(file)
      const pages = await out.copyPages(src, src.getPageIndices())
      pages.forEach((p) => out.addPage(p))
    }
    downloadPdf(await out.save(), 'combinado.pdf')
    setStatus('listo ✓')
  }

  return (
    <section className="folio__card" aria-labelledby="folio-merge">
      <h2 id="folio-merge">
        <span>⊕</span>Combinar
      </h2>
      <p>Uní varios PDFs en uno solo, en el orden en que los agregás.</p>
      <FilePicker id="merge-files" multiple label="agregar PDFs" onFiles={add} />
      {items.length > 0 && (
        <ul className="folio__files">
          {items.map(({ file, pages }, i) => (
            <li key={i}>
              <span>{file.name}</span>
              <span className="pages">{pages} pág.</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn--primary" onClick={merge} disabled={items.length < 2}>
        combinar {items.length > 1 ? `${items.length} archivos` : ''}
      </button>
      {items.length > 0 && (
        <button type="button" className="btn" onClick={() => setItems([])}>
          vaciar lista
        </button>
      )}
      <span className="folio__status" role="status">{status}</span>
    </section>
  )
}

function RotateCard() {
  const [item, setItem] = useState(null) // {file, pages}
  const [status, setStatus] = useState('')

  const rotate = async (delta) => {
    setStatus('rotando…')
    const doc = await loadDoc(item.file)
    doc.getPages().forEach((p) => p.setRotation(degrees(((p.getRotation().angle + delta) % 360 + 360) % 360)))
    downloadPdf(await doc.save(), item.file.name.replace(/\.pdf$/i, '') + '-rotado.pdf')
    setStatus('listo ✓')
  }

  return (
    <section className="folio__card" aria-labelledby="folio-rotate">
      <h2 id="folio-rotate">
        <span>⟳</span>Rotar
      </h2>
      <p>Rotá todas las páginas de un PDF 90° en cualquier dirección.</p>
      <FilePicker
        id="rotate-file"
        label={item ? item.file.name : 'elegir PDF'}
        onFiles={async ([file]) => {
          if (!file) return
          try {
            const doc = await loadDoc(file)
            setItem({ file, pages: doc.getPageCount() })
            setStatus(`${doc.getPageCount()} páginas`)
          } catch {
            setStatus(`no pude leer ${file.name}`)
          }
        }}
      />
      <div className="toolbar__group">
        <button type="button" className="btn btn--primary" onClick={() => rotate(-90)} disabled={!item}>
          ↺ 90° izq
        </button>
        <button type="button" className="btn btn--primary" onClick={() => rotate(90)} disabled={!item}>
          ↻ 90° der
        </button>
      </div>
      <span className="folio__status" role="status">{status}</span>
    </section>
  )
}

function ExtractCard() {
  const [item, setItem] = useState(null)
  const [range, setRange] = useState('')
  const [status, setStatus] = useState('')

  const extract = async () => {
    const src = await loadDoc(item.file)
    const indices = parseRange(range, src.getPageCount())
    if (indices.length === 0) {
      setStatus('rango inválido — probá algo como 1-3,5')
      return
    }
    setStatus('extrayendo…')
    const out = await PDFDocument.create()
    const pages = await out.copyPages(src, indices)
    pages.forEach((p) => out.addPage(p))
    downloadPdf(await out.save(), item.file.name.replace(/\.pdf$/i, '') + '-extracto.pdf')
    setStatus(`listo ✓ (${indices.length} páginas)`)
  }

  return (
    <section className="folio__card" aria-labelledby="folio-extract">
      <h2 id="folio-extract">
        <span>✂</span>Extraer páginas
      </h2>
      <p>Sacá un subconjunto de páginas a un PDF nuevo. Todo se procesa local, nada sale de tu navegador.</p>
      <FilePicker
        id="extract-file"
        label={item ? item.file.name : 'elegir PDF'}
        onFiles={async ([file]) => {
          if (!file) return
          try {
            const doc = await loadDoc(file)
            setItem({ file, pages: doc.getPageCount() })
            setStatus(`${doc.getPageCount()} páginas`)
          } catch {
            setStatus(`no pude leer ${file.name}`)
          }
        }}
      />
      <label className="field">
        páginas
        <input
          type="text"
          placeholder="ej: 1-3,5"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label="Rango de páginas a extraer"
        />
      </label>
      <button type="button" className="btn btn--primary" onClick={extract} disabled={!item || !range.trim()}>
        extraer
      </button>
      <span className="folio__status" role="status">{status}</span>
    </section>
  )
}

export default function Folio() {
  return (
    <ToolShell tool={tool} full>
      <div className="workarea folio" style={{ '--accent': tool.accent }}>
        <MergeCard />
        <RotateCard />
        <ExtractCard />
      </div>
    </ToolShell>
  )
}
