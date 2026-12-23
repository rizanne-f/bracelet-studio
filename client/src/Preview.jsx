import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer } from '@react-three/drei'
import Beads from './Beads.jsx'
import { R } from './physics'
import Wire from './Wire'
import Clasp from './Clasp'

export default function Preview({ beads, wire, threeRef, shake, restRef }) {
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

        <Beads beads={beads} shake={shake} restRef={restRef} />
      </group>
      <OrbitControls enablePan={false} minDistance={5} maxDistance={14} />
    </Canvas>
  )
}
