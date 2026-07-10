import { useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import Scene from '../scene/Scene.jsx'
import { TOOLS } from '../tools/registry.js'

export default function Landing() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const goTo = useCallback(
    (tool) => {
      if (leaving) return
      setLeaving(true)
      const delay = reducedMotion ? 0 : 460
      window.setTimeout(() => navigate(`/tool/${tool.id}`), delay)
    },
    [leaving, navigate, reducedMotion],
  )

  const toggle = useCallback(() => setOpen((v) => !v), [])

  return (
    <div className="landing">
      <div className="landing__canvas" aria-hidden="true">
        <Canvas shadows dpr={[1, 2]} camera={{ fov: 42, position: [3.2, 2.7, 6.6] }}>
          <Scene open={open} onToggle={toggle} onSelect={goTo} reducedMotion={reducedMotion} />
        </Canvas>
      </div>

      <header className="landing__header">
        <h1 className="landing__title">
          toolbox<span className="tick">_</span>
        </h1>
        <p className="landing__subtitle">seis herramientas open source, una caja</p>
      </header>

      <p className="landing__hint" aria-live="polite">
        {open ? 'elegí una herramienta' : 'tocá la caja para abrirla'}
      </p>

      {/* Equivalente accesible de la escena 3D: mismo set de acciones en DOM */}
      <nav className="tooldock" aria-label="Herramientas">
        <button
          type="button"
          className="tooldock__btn"
          onClick={toggle}
          aria-pressed={open}
        >
          <span className="tooldock__dot" aria-hidden="true" />
          {open ? 'cerrar caja' : 'abrir caja'}
        </button>
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className="tooldock__btn"
            style={{ '--accent': tool.accent }}
            onClick={() => goTo(tool)}
            aria-label={`Abrir ${tool.name}: ${tool.tagline}`}
          >
            <span className="tooldock__dot" aria-hidden="true" />
            {tool.name}
          </button>
        ))}
      </nav>

      <div className={`veil${leaving ? ' veil--on' : ''}`} aria-hidden="true" />
    </div>
  )
}
