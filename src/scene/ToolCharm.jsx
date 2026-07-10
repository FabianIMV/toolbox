import { useRef, useState, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Html } from '@react-three/drei'
import * as THREE from 'three'
import Glyph from './Glyph.jsx'

const damp = THREE.MathUtils.damp

// Una "ficha" flotante que representa a una herramienta dentro de la caja.
// Cerrada: descansa dentro del cofre. Abierta: sube en arco con stagger.
export default function ToolCharm({ tool, index, floatPos, open, openedAt, reducedMotion, onSelect }) {
  const group = useRef()
  const inner = useRef()
  const [hovered, setHovered] = useState(false)

  const { restPos, phase } = useMemo(() => {
    const col = index % 3
    const row = Math.floor(index / 3)
    return {
      restPos: new THREE.Vector3((col - 1) * 0.85, 0.55, (row - 0.5) * 0.75),
      phase: index * 1.7,
    }
  }, [index])

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer'
      return () => {
        document.body.style.cursor = 'auto'
      }
    }
  }, [hovered])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return

    const t = state.clock.elapsedTime
    // stagger: cada ficha arranca un poco después de la anterior
    const active = open && t - openedAt > index * 0.09
    const lambda = reducedMotion ? 30 : 3.2
    const target = active ? floatPos : restPos

    const bob = active && !reducedMotion ? Math.sin(t * 1.4 + phase) * 0.07 : 0
    g.position.x = damp(g.position.x, target.x, lambda, delta)
    g.position.y = damp(g.position.y, target.y + bob, lambda, delta)
    g.position.z = damp(g.position.z, target.z, lambda, delta)

    const s = damp(g.scale.x, active ? (hovered ? 1.18 : 1) : 0.45, lambda, delta)
    g.scale.setScalar(s)

    if (inner.current) {
      const targetTilt = hovered && active ? -0.18 : 0
      inner.current.rotation.x = damp(inner.current.rotation.x, targetTilt, 6, delta)
      inner.current.rotation.y = active && !reducedMotion ? Math.sin(t * 0.6 + phase) * 0.12 : 0
    }
  })

  // la etiqueta aparece al pasar el mouse; en touch, el dock inferior la reemplaza
  const showLabel = open && hovered

  return (
    <group ref={group} position={restPos.toArray()} scale={0.45}>
      <group ref={inner}>
        <RoundedBox
          args={[0.95, 0.95, 0.16]}
          radius={0.09}
          smoothness={3}
          castShadow
          onClick={(e) => {
            e.stopPropagation()
            if (open) onSelect(tool)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
          }}
          onPointerOut={() => setHovered(false)}
        >
          <meshStandardMaterial
            color={hovered ? '#243430' : '#1b2622'}
            roughness={0.4}
            metalness={0.3}
          />
        </RoundedBox>
        {/* borde acentuado */}
        <mesh position={[0, 0, -0.005]}>
          <boxGeometry args={[1.02, 1.02, 0.1]} />
          <meshStandardMaterial
            color={tool.accent}
            emissive={tool.accent}
            emissiveIntensity={hovered ? 0.9 : 0.3}
            roughness={0.5}
          />
        </mesh>
        <group position={[0, 0, 0.14]}>
          <Glyph type={tool.glyph} color={tool.accent} />
        </group>
        {showLabel && (
          <Html position={[0, -0.78, 0]} center distanceFactor={7} zIndexRange={[5, 0]}>
            <div className="charm-label" style={{ '--accent': tool.accent }}>
              <b>{tool.name}</b> · {tool.tagline}
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}
