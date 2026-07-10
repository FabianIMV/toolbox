import { useMemo } from 'react'
import * as THREE from 'three'

// Íconos 3D minimalistas por herramienta, construidos con primitivas.
// Cada glifo mide aprox. 0.5 x 0.5 unidades y se apoya sobre la ficha.

function Mat({ color, emissiveIntensity = 0.35, ...rest }) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={emissiveIntensity}
      roughness={0.35}
      metalness={0.15}
      {...rest}
    />
  )
}

function FrameGlyph({ color }) {
  const bar = 0.05
  const s = 0.46
  return (
    <group>
      {[
        [0, s / 2, 0, s + bar, bar, bar],
        [0, -s / 2, 0, s + bar, bar, bar],
        [s / 2, 0, 0, bar, s + bar, bar],
        [-s / 2, 0, 0, bar, s + bar, bar],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <Mat color={color} />
        </mesh>
      ))}
      {/* "foto": montaña y sol */}
      <mesh position={[0.02, -0.1, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.14, 0.2, 4]} />
        <Mat color={color} emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0.13, 0.12, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <Mat color={color} emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}

function BracketsGlyph({ color }) {
  const bar = 0.055
  const arm = 0.26
  const Chevron = ({ flip }) => (
    <group position={[flip ? 0.17 : -0.17, 0, 0]} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh position={[-0.06, 0.09, 0]} rotation={[0, 0, -0.7]}>
        <boxGeometry args={[arm, bar, bar]} />
        <Mat color={color} />
      </mesh>
      <mesh position={[-0.06, -0.09, 0]} rotation={[0, 0, 0.7]}>
        <boxGeometry args={[arm, bar, bar]} />
        <Mat color={color} />
      </mesh>
    </group>
  )
  return (
    <group>
      <Chevron />
      <Chevron flip />
      <mesh rotation={[0, 0, 1.1]}>
        <boxGeometry args={[0.34, bar * 0.8, bar * 0.8]} />
        <Mat color={color} emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

function GridGlyph({ color }) {
  const cells = []
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      cells.push([c, r, (r * 3 + c) % 2 === 0])
    }
  }
  return (
    <group position={[-0.17, -0.17, 0]}>
      {cells.map(([c, r, on], i) => (
        <mesh key={i} position={[c * 0.17, r * 0.17, on ? 0.03 : 0]}>
          <boxGeometry args={[0.12, 0.12, on ? 0.12 : 0.05]} />
          <Mat color={color} emissiveIntensity={on ? 0.7 : 0.08} />
        </mesh>
      ))}
    </group>
  )
}

function SquiggleGlyph({ color }) {
  const geometry = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      pts.push(new THREE.Vector3((t - 0.5) * 0.5, Math.sin(t * Math.PI * 3) * 0.12, 0))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    return new THREE.TubeGeometry(curve, 48, 0.035, 8, false)
  }, [])
  return (
    <group>
      <mesh geometry={geometry}>
        <Mat color={color} />
      </mesh>
      <mesh position={[0.28, 0.14, 0]} rotation={[0, 0, -0.8]}>
        <coneGeometry args={[0.05, 0.14, 8]} />
        <Mat color={color} emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}

function LinesGlyph({ color }) {
  const rows = [
    [0.4, 0.16],
    [0.3, 0.05],
    [0.36, -0.06],
    [0.2, -0.17],
  ]
  return (
    <group>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[0.52, 0.52, 0.03]} />
        <meshStandardMaterial color="#20291f" roughness={0.7} />
      </mesh>
      {rows.map(([w, y], i) => (
        <mesh key={i} position={[(w - 0.44) / 2, y, 0.01]}>
          <boxGeometry args={[w, 0.05, 0.04]} />
          <Mat color={color} emissiveIntensity={i === 0 ? 0.6 : 0.25} />
        </mesh>
      ))}
    </group>
  )
}

function StackGlyph({ color }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[i * 0.05 - 0.05, i * 0.07 - 0.07, i * 0.04]}>
          <boxGeometry args={[0.4, 0.5, 0.03]} />
          <Mat color={color} emissiveIntensity={0.12 + i * 0.2} />
        </mesh>
      ))}
    </group>
  )
}

const GLYPHS = {
  frame: FrameGlyph,
  brackets: BracketsGlyph,
  grid: GridGlyph,
  squiggle: SquiggleGlyph,
  lines: LinesGlyph,
  stack: StackGlyph,
}

export default function Glyph({ type, color }) {
  const Cmp = GLYPHS[type] ?? FrameGlyph
  return <Cmp color={color} />
}
