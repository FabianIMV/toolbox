import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { TOOLS } from '../tools/registry.js'
import { createWoodTexture, createLidTexture, createBrushedMetalTexture } from './textures.js'
import ToolCharm from './ToolCharm.jsx'
import { cameraPositionFor } from './layout.js'

const damp = THREE.MathUtils.damp

// Dimensiones del cofre
const W = 3.0 // ancho (x)
const D = 1.8 // profundidad (z)
const BODY_H = 1.05
const LID_H = 0.5
const WALL = 0.12
const OPEN_ANGLE = -1.92 // la tapa cae hacia atrás, pasada la vertical

function Hardware({ metalMap }) {
  const metal = (
    <meshStandardMaterial map={metalMap} color="#c9a35f" metalness={0.9} roughness={0.32} />
  )
  return (
    <group>
      {/* esquineras del cuerpo */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[(sx * (W - 0.1)) / 2, BODY_H / 2, (sz * (D - 0.1)) / 2]} castShadow>
            <boxGeometry args={[0.16, BODY_H, 0.16]} />
            {metal}
          </mesh>
        )),
      )}
      {/* cierre frontal */}
      <mesh position={[0, BODY_H - 0.14, D / 2 + 0.02]} castShadow>
        <boxGeometry args={[0.34, 0.3, 0.08]} />
        {metal}
      </mesh>
      <mesh position={[0, BODY_H - 0.3, D / 2 + 0.05]}>
        <torusGeometry args={[0.09, 0.025, 10, 24]} />
        {metal}
      </mesh>
    </group>
  )
}

function Lid({ open, reducedMotion, lidMap, woodMap, metalMap, onToggle, setHover }) {
  const hinge = useRef()

  useFrame((_, delta) => {
    if (!hinge.current) return
    const lambda = reducedMotion ? 30 : 2.6
    hinge.current.rotation.x = damp(hinge.current.rotation.x, open ? OPEN_ANGLE : 0, lambda, delta)
  })

  return (
    <group ref={hinge} position={[0, BODY_H, -D / 2]}>
      <group position={[0, LID_H / 2, D / 2]}>
        <RoundedBox
          args={[W, LID_H, D]}
          radius={0.06}
          smoothness={3}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation()
            onToggle()
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(true)
          }}
          onPointerOut={() => setHover(false)}
        >
          <meshStandardMaterial map={woodMap} roughness={0.62} metalness={0.05} />
        </RoundedBox>
        {/* placa superior con el grabado geométrico */}
        <mesh position={[0, LID_H / 2 + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W * 0.92, D * 0.88]} />
          <meshStandardMaterial map={lidMap} roughness={0.55} metalness={0.08} />
        </mesh>
        {/* manija */}
        <group position={[0, LID_H / 2 + 0.1, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.045, 0.7, 6, 14]} />
            <meshStandardMaterial map={metalMap} color="#c9a35f" metalness={0.9} roughness={0.3} />
          </mesh>
          {[-0.42, 0.42].map((x) => (
            <mesh key={x} position={[x, -0.05, 0]} castShadow>
              <boxGeometry args={[0.1, 0.14, 0.14]} />
              <meshStandardMaterial map={metalMap} color="#c9a35f" metalness={0.9} roughness={0.3} />
            </mesh>
          ))}
        </group>
        {/* contra-placa del cierre */}
        <mesh position={[0, -LID_H / 2 + 0.12, D / 2 + 0.02]}>
          <boxGeometry args={[0.34, 0.16, 0.08]} />
          <meshStandardMaterial map={metalMap} color="#c9a35f" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

// Posiciones flotantes según el ancho visible: abanico en pantallas anchas,
// grilla 3x2 sobre la caja en pantallas angostas.
function useFloatPositions(count) {
  const { camera, size } = useThree()
  return useMemo(() => {
    const aspect = size.width / size.height
    const camPos = new THREE.Vector3(...cameraPositionFor(aspect))
    const dist = camPos.distanceTo(new THREE.Vector3(0, 2.2, 0.7))
    const vFov = (camera.fov * Math.PI) / 180
    const visibleWidth = 2 * Math.tan(vFov / 2) * dist * aspect

    const positions = []
    if (visibleWidth >= 5.2) {
      const span = Math.min(5.7, visibleWidth - 1.4)
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5
        const a = t * 2.5
        positions.push(new THREE.Vector3(t * span, 2.1 + Math.cos(a) * 0.4, Math.cos(a) * 0.45 + 0.55))
      }
    } else {
      const spacing = Math.max(1.1, Math.min(1.55, (visibleWidth - 1.1) / 2))
      for (let i = 0; i < count; i++) {
        const col = (i % 3) - 1
        const row = Math.floor(i / 3)
        positions.push(new THREE.Vector3(col * spacing, row === 0 ? 3.15 : 1.9, 0.9))
      }
    }
    return positions
  }, [camera, size, count])
}

export default function Toolbox({ open, onToggle, onSelect, reducedMotion }) {
  const [hovered, setHovered] = useState(false)
  const openedAtRef = useRef(0)
  const clockRef = useRef(0)
  const floatPositions = useFloatPositions(TOOLS.length)

  const { woodMap, lidMap, innerMap, metalMap } = useMemo(
    () => ({
      woodMap: createWoodTexture(),
      lidMap: createLidTexture(),
      innerMap: createWoodTexture({ base: '#3c2817', dark: '#2a1a0d', light: '#4d3520' }),
      metalMap: createBrushedMetalTexture(),
    }),
    [],
  )

  useEffect(() => {
    if (open) openedAtRef.current = clockRef.current
  }, [open])

  useFrame((state) => {
    clockRef.current = state.clock.elapsedTime
  })

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer'
      return () => {
        document.body.style.cursor = 'auto'
      }
    }
  }, [hovered])

  return (
    <group>
      {/* cuerpo */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox
          args={[W, BODY_H, D]}
          radius={0.06}
          smoothness={3}
          position={[0, BODY_H / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={woodMap} roughness={0.62} metalness={0.05} />
        </RoundedBox>
        {/* interior oscuro visible al abrir */}
        <mesh position={[0, BODY_H - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W - WALL * 2, D - WALL * 2]} />
          <meshStandardMaterial map={innerMap} roughness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <Hardware metalMap={metalMap} />
      </group>

      <Lid
        open={open}
        reducedMotion={reducedMotion}
        lidMap={lidMap}
        woodMap={woodMap}
        metalMap={metalMap}
        onToggle={onToggle}
        setHover={setHovered}
      />

      {/* luz cálida que "sale" de la caja al abrirse */}
      <BoxGlow open={open} reducedMotion={reducedMotion} />

      {TOOLS.map((tool, i) => (
        <ToolCharm
          key={tool.id}
          tool={tool}
          index={i}
          floatPos={floatPositions[i]}
          open={open}
          openedAt={openedAtRef.current}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

function BoxGlow({ open, reducedMotion }) {
  const light = useRef()
  useFrame((_, delta) => {
    if (!light.current) return
    const lambda = reducedMotion ? 30 : 2.5
    light.current.intensity = damp(light.current.intensity, open ? 14 : 0, lambda, delta)
  })
  return <pointLight ref={light} position={[0, 1.4, 0.3]} color="#ffc477" intensity={0} distance={7} decay={2} />
}
