import { Link } from 'react-router-dom'

// Marco común de todas las herramientas: barra superior con vuelta a la caja.
export default function ToolShell({ tool, full = false, children }) {
  return (
    <div className="tool" style={{ '--accent': tool.accent }}>
      <header className="tool__bar">
        <Link to="/" className="tool__back" aria-label="Volver a la caja de herramientas">
          ← caja
        </Link>
        <h1 className="tool__name">
          <span className="dot" aria-hidden="true" />
          {tool.name}
        </h1>
        <span className="tool__tagline">{tool.tagline}</span>
      </header>
      <main className={`tool__body${full ? ' tool__body--full' : ''}`}>{children}</main>
    </div>
  )
}
