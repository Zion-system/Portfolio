/**
 * Petites scènes WebGL réutilisables dans les cartes éditoriales.
 * Chaque variante reste légère : quelques primitives Three.js suffisent à
 * donner une vraie profondeur aux services, projets et aperçus produit.
 */
import { Float, Sparkles } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

export type InteractiveSceneVariant = 'stack' | 'gallery' | 'dashboard' | 'orbit'

type InteractiveSceneProps = {
  variant: InteractiveSceneVariant
  reducedMotion: boolean
}

function SceneObjects({ variant, reducedMotion }: InteractiveSceneProps) {
  const group = useRef<THREE.Group>(null)
  const accentGroup = useRef<THREE.Group>(null)
  const motionFactor = reducedMotion ? 0 : 1

  const bars = useMemo(() => [0.45, 0.75, 0.58, 0.9, 0.68], [])

  useFrame(({ pointer }, delta) => {
    if (!group.current) return
    const targetTiltX = reducedMotion ? 0 : pointer.x * 0.18
    const targetTiltY = reducedMotion ? 0 : pointer.y * -0.12
    const targetLift = reducedMotion ? 0 : pointer.y * 0.08
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetTiltX, 0.045)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetTiltY, 0.045)
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetLift, 0.04)

    if (accentGroup.current) {
      accentGroup.current.rotation.z += delta * 0.16 * motionFactor
      accentGroup.current.rotation.y -= delta * 0.11 * motionFactor
    }
  })

  if (variant === 'stack') {
    return (
      <group ref={group}>
        <Float speed={reducedMotion ? 0 : 1.1} rotationIntensity={reducedMotion ? 0 : 0.18} floatIntensity={reducedMotion ? 0 : 0.24}>
          {[0, 1, 2].map((index) => (
            <mesh key={index} position={[-0.18 + index * 0.16, -0.42 + index * 0.34, index * 0.08]} rotation={[0.1, 0.2, index * 0.08]}>
              <boxGeometry args={[0.82, 0.18, 0.7]} />
              <meshPhysicalMaterial color={index === 2 ? '#00DDB0' : '#F9F7F3'} metalness={0.48} roughness={0.2} transmission={0.16} clearcoat={0.8} />
            </mesh>
          ))}
          <mesh position={[0.08, 0.24, 0.08]} rotation={[0, 0.2, -0.16]}>
            <octahedronGeometry args={[0.34, 0]} />
            <meshStandardMaterial color="#101116" emissive="#00DDB0" emissiveIntensity={0.35} metalness={0.75} roughness={0.2} />
          </mesh>
        </Float>
        <mesh ref={accentGroup} position={[0.15, 0, -0.22]} rotation={[0.7, 0.1, 0.2]}>
          <torusGeometry args={[0.75, 0.018, 10, 96]} />
          <meshBasicMaterial color="#19A88D" transparent opacity={0.82} />
        </mesh>
      </group>
    )
  }

  if (variant === 'gallery') {
    return (
      <group ref={group}>
        <Float speed={reducedMotion ? 0 : 0.8} rotationIntensity={reducedMotion ? 0 : 0.22} floatIntensity={reducedMotion ? 0 : 0.2}>
          <mesh rotation={[0.18, 0.3, 0.06]}>
            <icosahedronGeometry args={[0.72, 2]} />
            <meshPhysicalMaterial color="#00DDB0" emissive="#19A88D" emissiveIntensity={0.3} metalness={0.58} roughness={0.17} clearcoat={0.85} />
          </mesh>
          <mesh scale={1.01}>
            <icosahedronGeometry args={[0.72, 2]} />
            <meshBasicMaterial color="#F9F7F3" wireframe transparent opacity={0.32} />
          </mesh>
        </Float>
        <mesh ref={accentGroup} rotation={[Math.PI / 2.7, 0.2, 0.4]}>
          <torusGeometry args={[1.08, 0.025, 12, 128]} />
          <meshBasicMaterial color="#19A88D" transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[0.5, -0.4, 0.1]}>
          <torusGeometry args={[1.28, 0.012, 12, 128]} />
          <meshBasicMaterial color="#F5C84C" transparent opacity={0.72} />
        </mesh>
      </group>
    )
  }

  if (variant === 'dashboard') {
    return (
      <group ref={group}>
        <Float speed={reducedMotion ? 0 : 0.72} rotationIntensity={reducedMotion ? 0 : 0.12} floatIntensity={reducedMotion ? 0 : 0.16}>
          {bars.map((height, index) => (
            <mesh key={index} position={[-0.72 + index * 0.36, -0.42 + height / 2, 0]}>
              <boxGeometry args={[0.22, height, 0.22]} />
              <meshStandardMaterial color={index === 3 ? '#19A88D' : '#00DDB0'} emissive={index === 3 ? '#19A88D' : '#19A88D'} emissiveIntensity={0.4} metalness={0.45} roughness={0.22} />
            </mesh>
          ))}
          <mesh position={[0.02, 0.16, -0.08]} rotation={[0.2, 0.3, 0.1]}>
            <boxGeometry args={[1.8, 0.06, 0.06]} />
            <meshBasicMaterial color="#F9F7F3" transparent opacity={0.5} />
          </mesh>
        </Float>
        <mesh ref={accentGroup} position={[0.7, 0.62, -0.15]}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshStandardMaterial color="#F5C84C" emissive="#F5C84C" emissiveIntensity={0.65} metalness={0.35} roughness={0.2} />
        </mesh>
      </group>
    )
  }

  return (
    <group ref={group}>
      <Float speed={reducedMotion ? 0 : 0.9} rotationIntensity={reducedMotion ? 0 : 0.15} floatIntensity={reducedMotion ? 0 : 0.24}>
        <mesh>
          <sphereGeometry args={[0.68, 32, 32]} />
          <meshPhysicalMaterial color="#19A88D" emissive="#19A88D" emissiveIntensity={0.32} metalness={0.35} roughness={0.16} clearcoat={0.75} />
        </mesh>
      </Float>
      <mesh ref={accentGroup} rotation={[Math.PI / 2.2, 0.1, 0.2]}>
        <torusGeometry args={[0.98, 0.018, 10, 96]} />
        <meshBasicMaterial color="#00DDB0" transparent opacity={0.82} />
      </mesh>
    </group>
  )
}

export default function InteractiveScene({ variant, reducedMotion }: InteractiveSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.35]}
      camera={{ position: [0, 0, 4], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#000000', 0)}
    >
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#F9F7F3', '#101116', 1.15]} />
      <pointLight position={[2.2, 2.8, 3.2]} intensity={9} distance={7} color="#F9F7F3" />
      <pointLight position={[-2.6, -1.4, 1.6]} intensity={6} distance={6} color="#19A88D" />
      <SceneObjects variant={variant} reducedMotion={reducedMotion} />
      <Sparkles count={variant === 'dashboard' ? 12 : 20} scale={[3.8, 3.8, 3.8]} size={1.1} speed={reducedMotion ? 0 : 0.12} color="#F9F7F3" />
    </Canvas>
  )
}
