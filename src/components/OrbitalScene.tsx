/**
 * Vue 3D indépendante : elle reçoit uniquement l'état reducedMotion du
 * contrôleur et expose une scène légère, remplaçable par un modèle glTF plus tard.
 */
import { Float, Sparkles } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

type OrbitalSceneProps = {
  reducedMotion: boolean
}

type Satellite = {
  position: [number, number, number]
  scale: number
  color: string
}

function ClarityObject({ reducedMotion }: OrbitalSceneProps) {
  const core = useRef<THREE.Group>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const satelliteGroup = useRef<THREE.Group>(null)

  // Les satellites restent des données simples pour faciliter leur remplacement.
  const satellites = useMemo<Satellite[]>(
    () => [
      { position: [1.66, 0.42, 0.14], scale: 0.1, color: '#8B5CF6' },
      { position: [-1.52, -0.34, 0.28], scale: 0.07, color: '#01E1AA' },
      { position: [0.42, 1.5, -0.2], scale: 0.078, color: '#FBBF24' },
      { position: [-0.72, -1.38, 0.25], scale: 0.06, color: '#8B5CF6' },
    ],
    [],
  )

  // Boucle frame : mouvement lent + réponse au pointeur, sans état React à chaque frame.
  useFrame(({ pointer }, delta) => {
    if (!core.current) return

    const motion = reducedMotion ? 0 : 1
    core.current.rotation.y += delta * 0.13 * motion
    core.current.rotation.x = THREE.MathUtils.lerp(core.current.rotation.x, pointer.y * 0.13, 0.045)
    core.current.rotation.z = THREE.MathUtils.lerp(core.current.rotation.z, pointer.x * -0.08, 0.045)

    if (ringA.current && ringB.current && satelliteGroup.current) {
      ringA.current.rotation.z += delta * 0.22 * motion
      ringB.current.rotation.x -= delta * 0.16 * motion
      satelliteGroup.current.rotation.y -= delta * 0.18 * motion
    }
  })

  return (
    <group ref={core}>
      <Float
        speed={reducedMotion ? 0 : 1.05}
        rotationIntensity={reducedMotion ? 0 : 0.12}
        floatIntensity={reducedMotion ? 0 : 0.24}
      >
        <mesh castShadow>
          <icosahedronGeometry args={[1.03, 4]} />
          <meshPhysicalMaterial
            color="#01E1AA"
            emissive="#29AFA0"
            emissiveIntensity={0.55}
            metalness={0.28}
            roughness={0.2}
            clearcoat={0.75}
            clearcoatRoughness={0.2}
            transmission={0.12}
            thickness={0.65}
          />
        </mesh>
        <mesh scale={1.014}>
          <icosahedronGeometry args={[1.03, 2]} />
          <meshBasicMaterial color="#FDFBF7" wireframe transparent opacity={0.36} />
        </mesh>
      </Float>

      <mesh ref={ringA} rotation={[Math.PI / 2.7, 0.18, 0.2]}>
        <torusGeometry args={[1.5, 0.014, 12, 128]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.8} />
      </mesh>
      <mesh ref={ringB} rotation={[0.56, -0.42, 0.15]}>
        <torusGeometry args={[1.79, 0.01, 12, 128]} />
        <meshBasicMaterial color="#FBBF24" transparent opacity={0.72} />
      </mesh>

      <group ref={satelliteGroup}>
        {satellites.map((satellite, index) => (
          <mesh key={index} position={satellite.position} scale={satellite.scale}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              color={satellite.color}
              emissive={satellite.color}
              emissiveIntensity={0.65}
              metalness={0.4}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function OrbitalScene({ reducedMotion }: OrbitalSceneProps) {
  return (
    // Canvas est isolé dans un chunk lazy chargé uniquement dans le hero.
    <Canvas
      dpr={[1, 1.35]}
      camera={{ position: [0, 0, 5.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#000000', 0)}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={['#FDFBF7', '#B9F4E2', 1.1]} />
      <pointLight position={[2.8, 2.6, 3.6]} intensity={12} distance={8} color="#FBBF24" />
      <pointLight position={[-3.2, -1.6, 1.4]} intensity={8} distance={7} color="#8B5CF6" />
      <ClarityObject reducedMotion={reducedMotion} />
      <Sparkles
        count={28}
        scale={[4.6, 4.6, 4.6]}
        size={1.25}
        speed={reducedMotion ? 0 : 0.16}
        color="#8B5CF6"
      />
    </Canvas>
  )
}
