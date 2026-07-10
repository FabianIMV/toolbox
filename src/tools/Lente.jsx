import { useRef, useState, useEffect, useCallback } from 'react'
import { Canvas, FabricImage, IText, filters } from 'fabric'
import ToolShell from './ToolShell.jsx'
import { toolById } from './registry.js'

const tool = toolById('lente')

const DEFAULT_ADJUST = { brightness: 0, contrast: 0, saturation: 0, grayscale: false }

export default function Lente() {
  const canvasElRef = useRef(null)
  const fabricRef = useRef(null)
  const imageRef = useRef(null)
  const fileRef = useRef(null)
  const [hasImage, setHasImage] = useState(false)
  const [adjust, setAdjust] = useState(DEFAULT_ADJUST)

  useEffect(() => {
    const el = canvasElRef.current
    const width = Math.min(el.parentElement.clientWidth - 2, 900)
    const canvas = new Canvas(el, {
      width,
      height: Math.round(width * 0.62),
      preserveObjectStacking: true,
    })
    fabricRef.current = canvas
    return () => {
      canvas.dispose()
      fabricRef.current = null
      imageRef.current = null
    }
  }, [])

  const openImage = async (file) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    try {
      const img = await FabricImage.fromURL(url)
      const canvas = fabricRef.current
      canvas.clear()
      imageRef.current = img
      const scale = Math.min(canvas.width / img.width, canvas.height / img.height)
      img.scale(scale)
      canvas.add(img)
      canvas.centerObject(img)
      canvas.renderAll()
      setHasImage(true)
      setAdjust(DEFAULT_ADJUST)
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  const applyAdjust = useCallback((next) => {
    setAdjust(next)
    const img = imageRef.current
    if (!img) return
    const fx = []
    if (next.brightness !== 0) fx.push(new filters.Brightness({ brightness: next.brightness }))
    if (next.contrast !== 0) fx.push(new filters.Contrast({ contrast: next.contrast }))
    if (next.saturation !== 0) fx.push(new filters.Saturation({ saturation: next.saturation }))
    if (next.grayscale) fx.push(new filters.Grayscale())
    img.filters = fx
    img.applyFilters()
    fabricRef.current.renderAll()
  }, [])

  const addText = () => {
    const canvas = fabricRef.current
    const text = new IText('doble click para editar', {
      left: 60,
      top: 60,
      fill: tool.accent,
      fontFamily: 'Space Grotesk, sans-serif',
      fontSize: 36,
    })
    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
  }

  const removeSelected = () => {
    const canvas = fabricRef.current
    canvas.getActiveObjects().forEach((o) => canvas.remove(o))
    canvas.discardActiveObject()
    canvas.renderAll()
    if (imageRef.current && !canvas.contains(imageRef.current)) {
      imageRef.current = null
      setHasImage(canvas.getObjects().length > 0)
    }
  }

  const exportPng = () => {
    const url = fabricRef.current.toDataURL({ format: 'png', multiplier: 2 })
    const a = document.createElement('a')
    a.href = url
    a.download = 'lente.png'
    a.click()
  }

  const slider = (key, label, min = -1, max = 1) => (
    <label className="field" key={key}>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step="0.05"
        value={adjust[key]}
        disabled={!hasImage}
        onChange={(e) => applyAdjust({ ...adjust, [key]: Number(e.target.value) })}
        aria-label={label}
      />
    </label>
  )

  return (
    <ToolShell tool={tool} full>
      <div className="toolbar" style={{ '--accent': tool.accent }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={(e) => {
            openImage(e.target.files[0])
            e.target.value = ''
          }}
        />
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          abrir imagen
        </button>
        {slider('brightness', 'brillo')}
        {slider('contrast', 'contraste')}
        {slider('saturation', 'saturación')}
        <button
          type="button"
          className="btn"
          aria-pressed={adjust.grayscale}
          disabled={!hasImage}
          onClick={() => applyAdjust({ ...adjust, grayscale: !adjust.grayscale })}
        >
          b/n
        </button>
        <span className="toolbar__spacer" />
        <button type="button" className="btn" onClick={addText}>
          + texto
        </button>
        <button type="button" className="btn" onClick={removeSelected}>
          borrar selección
        </button>
        <button type="button" className="btn btn--primary" onClick={exportPng}>
          exportar PNG
        </button>
      </div>
      <div className="workarea lente" style={{ '--accent': tool.accent }}>
        <div className="lente__stage">
          <canvas ref={canvasElRef} aria-label="Lienzo de edición" />
        </div>
      </div>
    </ToolShell>
  )
}
