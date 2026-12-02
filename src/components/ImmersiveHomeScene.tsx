import { Float, Sparkles, Trail } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

type ImmersiveHomeSceneProps = {
  reducedMotion: boolean
  scrollProgressRef: { current: number }
}

function UniverseObjects({ reducedMotion, scrollProgressRef }: ImmersiveHomeSceneProps) {
  const size = useThree((state) => state.size)
  const wide = size.width >= 1024
  const baseOffsetX = wide ? 1.62 : 0
  const baseOffsetY = wide ? 0.05 : size.width <= 560 ? -1.88 : -0.85
  const targetScale = wide ? 0.84 : size.width <= 560 ? 0.62 : 0.78

  const universe = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const planet = useRef<THREE.Group>(null)
  const moon = useRef<THREE.Group>(null)
  const comet = useRef<THREE.Group>(null)
  const structure = useRef<THREE.Group>(null)
  const orbitA = useRef<THREE.Mesh>(null)
  const orbitB = useRef<THREE.Mesh>(null)
  const pointerTarget = useRef(new THREE.Vector2())
  const progress = useRef(0)
  const motionFactor = reducedMotion ? 0 : 1

  const starPositions = useMemo(() => [
    [-2.7, 1.8, -1.5], [2.8, 1.7, -1.1], [3.1, -1.4, -0.8], [-2.9, -1.6, -0.5],
    [1.2, 2.25, -1.8], [-1.4, 2.45, -1.4], [2.1, -2.1, -1.8], [-2, -2.3, -1.5],
  ] as [number, number, number][], [])

  useFrame(({ pointer, clock }, delta) => {
    if (!universe.current || !core.current || !planet.current || !moon.current || !comet.current || !structure.current) return

    progress.current = THREE.MathUtils.lerp(progress.current, scrollProgressRef.current, 0.09)
    pointerTarget.current.x = THREE.MathUtils.lerp(pointerTarget.current.x, pointer.x, 0.06)
    pointerTarget.current.y = THREE.MathUtils.lerp(pointerTarget.current.y, pointer.y, 0.06)

    const scroll = progress.current
    const time = clock.getElapsedTime()
    const reveal = THREE.MathUtils.smoothstep(scroll, 0.2, 0.76)

    universe.current.position.x = THREE.MathUtils.lerp(universe.current.position.x, baseOffsetX + pointerTarget.current.x * 0.08, 0.035)
    universe.current.position.y = THREE.MathUtils.lerp(universe.current.position.y, baseOffsetY + scroll * 0.15, 0.04)
    const scale = THREE.MathUtils.lerp(universe.current.scale.x, targetScale, 0.04)
    universe.current.scale.setScalar(scale)
    universe.current.rotation.y = THREE.MathUtils.lerp(universe.current.rotation.y, pointerTarget.current.x * 0.12 + scroll * 0.18, 0.035)
    universe.current.rotation.x = THREE.MathUtils.lerp(universe.current.rotation.x, pointerTarget.current.y * -0.08 - scroll * 0.08, 0.035)

    core.current.rotation.y += delta * 0.13 * motionFactor
    core.current.rotation.x = THREE.MathUtils.lerp(core.current.rotation.x, pointerTarget.current.y * 0.12, 0.04)
    core.current.rotation.z = THREE.MathUtils.lerp(core.current.rotation.z, pointerTarget.current.x * -0.08, 0.04)
    core.current.position.y = Math.sin(time * 0.65) * 0.055 * motionFactor + scroll * 2.25

    orbitA.current && (orbitA.current.rotation.z += delta * 0.18 * motionFactor)
    orbitB.current && (orbitB.current.rotation.x -= delta * 0.13 * motionFactor)

    planet.current.rotation.y += delta * 0.08 * motionFactor
    planet.current.position.x = 1.65 + Math.sin(time * 0.34) * 0.08 * motionFactor + scroll * 0.95
    planet.current.position.y = 0.54 + scroll * 1.35
    planet.current.rotation.z = scroll * 0.35

    moon.current.rotation.y -= delta * 0.2 * motionFactor
    moon.current.position.x = -1.68 + Math.cos(time * 0.48) * 0.12 * motionFactor - scroll * 0.85
    moon.current.position.y = 1.4 + scroll * 0.95

    comet.current.position.x = -1.5 + scroll * 3.1
    comet.current.position.y = -1.3 + Math.sin(time * 0.62) * 0.16 * motionFactor + scroll * 2.7
    comet.current.rotation.z = -0.35 + scroll * 1.15

    structure.current.visible = reveal > 0.01
    structure.current.scale.setScalar(0.15 + reveal * 1.08)
    structure.current.position.y = -1.8 + reveal * 1.95
    structure.current.rotation.y = scroll * 0.85 + (reducedMotion ? 0 : time * 0.22)
    structure.current.rotation.x = pointerTarget.current.y * 0.12
  })

  return (
    <group ref={universe}>
      <group ref={core}>
        <Float speed={reducedMotion ? 0 : 1.1} rotationIntensity={reducedMotion ? 0 : 0.08} floatIntensity={reducedMotion ? 0 : 0.18}>
          <mesh castShadow>
            <sphereGeometry args={[1.08, 64, 64]} />
            <meshPhysicalMaterial color="#19A88D" emissive="#00DDB0" emissiveIntensity={0.75} metalness={0.2} roughness={0.18} clearcoat={0.9} clearcoatRoughness={0.16} transmission={0.08} thickness={0.8} />
          </mesh>
          <mesh scale={1.012}>
            <icosahedronGeometry args={[1.08, 3]} />
            <meshBasicMaterial color="#F9F7F3" wireframe transparent opacity={0.38} />
          </mesh>
          <mesh scale={1.05}>
            <sphereGeometry args={[1.08, 32, 32]} />
            <meshBasicMaterial color="#00DDB0" transparent opacity={0.07} />
          </mesh>
        </Float>
        <mesh ref={orbitA} rotation={[Math.PI / 2.75, 0.18, 0.25]}>
          <torusGeometry args={[1.46, 0.012, 12, 160]} />
          <meshBasicMaterial color="#00DDB0" transparent opacity={0.62} />
        </mesh>
        <mesh ref={orbitB} rotation={[0.52, -0.48, 0.12]}>
          <torusGeometry args={[1.78, 0.009, 12, 160]} />
          <meshBasicMaterial color="#F5C84C" transparent opacity={0.72} />
        </mesh>
        <pointLight color="#00DDB0" intensity={7} distance={4.5} decay={2} />
      </group>

      <group ref={planet}>
        <mesh castShadow>
          <sphereGeometry args={[0.48, 40, 40]} />
          <meshStandardMaterial color="#101116" roughness={0.82} metalness={0.18} />
        </mesh>
        <mesh rotation={[0.4, 0.1, 0.3]}>
          <torusGeometry args={[0.67, 0.012, 10, 96]} />
          <meshBasicMaterial color="#19A88D" transparent opacity={0.62} />
        </mesh>
      </group>

      <group ref={moon}>
        <mesh>
          <sphereGeometry args={[0.19, 24, 24]} />
          <meshStandardMaterial color="#F9F7F3" emissive="#F5C84C" emissiveIntensity={0.18} roughness={0.55} />
        </mesh>
        <mesh scale={1.12}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshBasicMaterial color="#F5C84C" transparent opacity={0.08} />
        </mesh>
      </group>

      <group ref={comet}>
        <Trail width={0.2} length={2.6} color="#F5C84C" attenuation={(width) => width * width}>
          <mesh>
            <sphereGeometry args={[0.085, 20, 20]} />
            <meshBasicMaterial color="#F5C84C" />
          </mesh>
        </Trail>
        <pointLight color="#F5C84C" intensity={2.5} distance={2.5} decay={2} />
      </group>

      <group ref={structure} position={[0, -1.8, 0.6]}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[1.25, 0.08, 0.82]} />
          <meshPhysicalMaterial color="#F9F7F3" emissive="#00DDB0" emissiveIntensity={0.22} metalness={0.35} roughness={0.22} transparent opacity={0.92} wireframe />
        </mesh>
        <mesh position={[0, 0.62, 0]} rotation={[0, 0.3, 0]}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#00DDB0" emissive="#00DDB0" emissiveIntensity={0.55} metalness={0.35} roughness={0.18} />
        </mesh>
        <mesh position={[-0.36, -0.22, 0.12]}>
          <boxGeometry args={[0.12, 0.64, 0.12]} />
          <meshStandardMaterial color="#19A88D" emissive="#00DDB0" emissiveIntensity={0.28} metalness={0.4} roughness={0.2} />
        </mesh>
        <mesh position={[0.36, -0.22, -0.12]}>
          <boxGeometry args={[0.12, 0.64, 0.12]} />
          <meshStandardMaterial color="#F5C84C" emissive="#F5C84C" emissiveIntensity={0.3} metalness={0.35} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.26, -0.24]}>
          <torusGeometry args={[0.66, 0.012, 8, 64]} />
          <meshBasicMaterial color="#00DDB0" transparent opacity={0.62} />
        </mesh>
      </group>

      {starPositions.map((position, index) => <mesh key={index} position={position} scale={index % 3 === 0 ? 0.035 : 0.022}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={index % 2 ? '#00DDB0' : '#F5C84C'} />
      </mesh>)}
      <Sparkles count={105} scale={[7.2, 5.2, 4.6]} size={1.15} speed={reducedMotion ? 0 : 0.14} color="#19A88D" />
    </group>
  )
}

export default function ImmersiveHomeScene({ reducedMotion, scrollProgressRef }: ImmersiveHomeSceneProps) {
  return (
    <Canvas dpr={[1, 1.45]} camera={{ position: [0, 0, 5.6], fov: 35 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => gl.setClearColor('#000000', 0)}>
      <ambientLight intensity={0.76} />
      <hemisphereLight args={['#F9F7F3', '#101116', 1.35]} />
      <pointLight position={[-3, 2.5, 3]} color="#F5C84C" intensity={2.6} distance={7} />
      <pointLight position={[3, -2, 2]} color="#00DDB0" intensity={3.4} distance={8} />
      <UniverseObjects reducedMotion={reducedMotion} scrollProgressRef={scrollProgressRef} />
    </Canvas>
  )
}
