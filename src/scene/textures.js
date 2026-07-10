import * as THREE from 'three'

// Texturas procedurales dibujadas en canvas: nada de assets externos,
// la escena entera se genera en el cliente.

function makeCanvas(size) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  return canvas
}

function toTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 4
  return tex
}

// Veta de madera: bandas verticales onduladas sobre una base cálida.
export function createWoodTexture({ base = '#6d4a2c', dark = '#503318', light = '#8a6238', size = 512 } = {}) {
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)

  // vetas
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * size
    const width = 1 + Math.random() * 3.5
    const wobble = 6 + Math.random() * 18
    const alpha = 0.08 + Math.random() * 0.22
    ctx.strokeStyle = Math.random() > 0.5 ? dark : light
    ctx.globalAlpha = alpha
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x, -10)
    for (let y = 0; y <= size + 10; y += 24) {
      ctx.lineTo(x + Math.sin(y * 0.02 + i) * wobble, y)
    }
    ctx.stroke()
  }

  // nudos
  for (let i = 0; i < 5; i++) {
    const cx = Math.random() * size
    const cy = Math.random() * size
    const r = 4 + Math.random() * 10
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.4)
    grad.addColorStop(0, dark)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = 0.35
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2)
    ctx.fill()
  }

  // grano fino
  ctx.globalAlpha = 0.05
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#000' : '#fff'
    ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1 + Math.random() * 3)
  }
  ctx.globalAlpha = 1

  return toTexture(canvas)
}

// Tapa: misma madera + un grabado geométrico sutil (círculos y hexagrama).
export function createLidTexture(opts = {}) {
  const size = 512
  const woodTex = createWoodTexture({ ...opts, size })
  const canvas = woodTex.image
  const ctx = canvas.getContext('2d')
  const c = size / 2

  ctx.strokeStyle = '#d9a05b'
  ctx.globalAlpha = 0.28
  ctx.lineWidth = 2

  // anillos concéntricos
  for (const r of [size * 0.3, size * 0.21, size * 0.34]) {
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // hexagrama: dos triángulos superpuestos
  const tri = (offset) => {
    ctx.beginPath()
    for (let i = 0; i <= 3; i++) {
      const a = offset + (i * 2 * Math.PI) / 3
      const x = c + Math.cos(a) * size * 0.3
      const y = c + Math.sin(a) * size * 0.3
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  tri(-Math.PI / 2)
  tri(Math.PI / 2)

  // círculos satélite ("semilla")
  ctx.globalAlpha = 0.16
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    ctx.beginPath()
    ctx.arc(c + Math.cos(a) * size * 0.15, c + Math.sin(a) * size * 0.15, size * 0.15, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  woodTex.needsUpdate = true
  return woodTex
}

// Metal cepillado para herrajes.
// La textura multiplica al color del material, así que la base es casi blanca.
export function createBrushedMetalTexture({ base = '#d8dcdf', size = 256 } = {}) {
  const canvas = makeCanvas(size)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  ctx.globalAlpha = 0.06
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'
    const y = Math.random() * size
    ctx.fillRect(0, y, size, 1)
  }
  ctx.globalAlpha = 1
  return toTexture(canvas, 2, 2)
}
