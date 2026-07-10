import { useRef, useState, useEffect, useCallback } from 'react'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('trazo')
const COLORS = ['#ede4d3', '#e8a24b', '#5bc0eb', '#f25f5c', '#8bd450', '#b388eb']
const BG = '#0a0f0e'

export default function Trazo() {
  const canvasRef = useRef(null)
  const strokesRef = useRef([]) // [{color, size, eraser, points:[[x,y],...]}]
  const currentRef = useRef(null)
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(4)
  const [eraser, setEraser] = useState(false)
  const [strokeCount, setStrokeCount] = useState(0)

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)
    for (const s of strokesRef.current) drawStroke(ctx, s)
  }, [])

  const resize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = window.devicePixelRatio || 1
    const { clientWidth, clientHeight } = canvas
    canvas.width = clientWidth * dpr
    canvas.height = clientHeight * dpr
    redraw()
  }, [redraw])

  useEffect(() => {
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [resize])

  const pointFromEvent = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }

  const onPointerDown = (e) => {
    e.preventDefault()
    canvasRef.current.setPointerCapture(e.pointerId)
    currentRef.current = { color, size, eraser, points: [pointFromEvent(e)] }
  }

  const onPointerMove = (e) => {
    const stroke = currentRef.current
    if (!stroke) return
    stroke.points.push(pointFromEvent(e))
    // dibuja solo el último segmento para no redibujar todo en cada move
    const ctx = canvasRef.current.getContext('2d')
    drawStroke(ctx, stroke, stroke.points.length - 2)
  }

  const onPointerUp = () => {
    if (!currentRef.current) return
    strokesRef.current.push(currentRef.current)
    currentRef.current = null
    setStrokeCount(strokesRef.current.length)
  }

  const undo = () => {
    strokesRef.current.pop()
    setStrokeCount(strokesRef.current.length)
    redraw()
  }

  const clear = () => {
    strokesRef.current = []
    setStrokeCount(0)
    redraw()
  }

  const exportPng = () => {
    const url = canvasRef.current.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = 'trazo.png'
    a.click()
  }

  return (
    <ToolShell tool={tool} full>
      <div className="toolbar" style={{ '--accent': tool.accent }}>
        <div className="toolbar__group" role="group" aria-label="Colores">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="swatch"
              style={{ background: c }}
              aria-pressed={!eraser && color === c}
              aria-label={`Color ${c}`}
              onClick={() => {
                setColor(c)
                setEraser(false)
              }}
            />
          ))}
        </div>
        <button type="button" className="btn" aria-pressed={eraser} onClick={() => setEraser((v) => !v)}>
          goma
        </button>
        <label className="field">
          grosor {size}
          <input
            type="range"
            min="1"
            max="24"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            aria-label="Grosor del trazo"
          />
        </label>
        <span className="toolbar__spacer" />
        <button type="button" className="btn" onClick={undo} disabled={strokeCount === 0}>
          deshacer
        </button>
        <button type="button" className="btn" onClick={clear} disabled={strokeCount === 0}>
          borrar todo
        </button>
        <button type="button" className="btn btn--primary" onClick={exportPng}>
          exportar PNG
        </button>
      </div>
      <div className="workarea trazo">
        <canvas
          ref={canvasRef}
          className="trazo__canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Pizarra de dibujo"
        />
      </div>
    </ToolShell>
  )
}

function drawStroke(ctx, stroke, fromIndex = 0) {
  const pts = stroke.points
  if (pts.length < 2) {
    if (fromIndex === 0 && pts.length === 1) {
      ctx.save()
      ctx.globalCompositeOperation = stroke.eraser ? 'destination-out' : 'source-over'
      ctx.fillStyle = stroke.color
      ctx.beginPath()
      ctx.arc(pts[0][0], pts[0][1], (stroke.eraser ? stroke.size * 2 : stroke.size) / 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    return
  }
  ctx.save()
  ctx.globalCompositeOperation = stroke.eraser ? 'destination-out' : 'source-over'
  ctx.strokeStyle = stroke.color
  ctx.lineWidth = stroke.eraser ? stroke.size * 2 : stroke.size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  const start = Math.max(0, fromIndex)
  ctx.moveTo(pts[start][0], pts[start][1])
  for (let i = start + 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.stroke()
  ctx.restore()
}
