import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer } from '@react-three/drei'
import Bead from './Bead'
import Wire from './Wire'
import Clasp from './Clasp'
import { getBead, totalWidth } from './beads'

const R = 2.4

export default function Preview({ beads, wire, threeRef }) {
  let used = 0
  const total = totalWidth(beads)

  return (
    <Canvas camera={{ position: [0, -0.5, 9], fov: 45 }}
      onCreated={(three) => { threeRef.current = three }}>
      <color attach="background" args={['#e9e6df']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.5} />
      <Environment resolution={256}>
        <Lightformer position={[0, 4, 4]} scale={8} intensity={2} />
        <Lightformer position={[-5, 0, 2]} scale={4} intensity={1} />
      </Environment>

      <group position={[0, 0.4, 0]}>
        <Wire radius={R} color={wire} />
        <Clasp position={[0, R, 0]} color={wire} />

        {beads.map((key, i) => {
          const bead = getBead(key)
          // centre of this bead, measured along the bottom of the ring
          const offset = used + bead.width / 2 - total / 2
          used += bead.width
          const angle = -Math.PI / 2 + offset / R
          return (
            <group key={i} position={[R * Math.cos(angle), R * Math.sin(angle), 0]}
              rotation={[0, 0, angle + Math.PI / 2]}>
              <Bead bead={bead} />
            </group>
          )
        })}
      </group>
      <OrbitControls enablePan={false} minDistance={5} maxDistance={14} />
    </Canvas>
  )
}
