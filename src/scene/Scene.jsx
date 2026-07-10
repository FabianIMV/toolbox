import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import Toolbox from './Toolbox.jsx'
import { cameraPositionFor } from './layout.js'

// Entorno procedural (reflejos para los metales) sin descargar HDRIs.
function StudioEnvironment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const rt = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = rt.texture
    scene.environmentIntensity = 0.75
    return () => {
      scene.environment = null
      rt.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

// Aleja la cámara en pantallas angostas para que las fichas entren completas.
function ResponsiveCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    camera.position.set(...cameraPositionFor(size.width / size.height))
    camera.lookAt(0, 1, 0)
  }, [camera, size])
  return null
}

export default function Scene({ open, onToggle, onSelect, reducedMotion }) {
  return (
    <>
      <StudioEnvironment />
      <ResponsiveCamera />

      <ambientLight intensity={0.25} color="#bcd0c9" />
      <directionalLight
        position={[5, 7, 4]}
        intensity={1.6}
        color="#fff2df"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={6}
        shadow-camera-bottom={-3}
      />
      <pointLight position={[-4, 3, -3]} intensity={6} color="#4f8f83" distance={12} decay={2} />

      <Toolbox open={open} onToggle={onToggle} onSelect={onSelect} reducedMotion={reducedMotion} />

      <ContactShadows position={[0, 0.005, 0]} opacity={0.55} scale={12} blur={2.4} far={3} resolution={512} frames={Infinity} />

      {/* piso sutil que recibe la luz */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[9, 48]} />
        <meshStandardMaterial color="#101816" roughness={0.95} metalness={0} />
      </mesh>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        target={[0, 1, 0]}
        minPolarAngle={0.7}
        maxPolarAngle={1.45}
        minAzimuthAngle={-1.05}
        maxAzimuthAngle={1.05}
      />
    </>
  )
}
