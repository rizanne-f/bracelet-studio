import { useMemo } from 'react'
import * as THREE from 'three'

const STRANDS = 6
const TWISTS = 40 // higher = tighter rope

// Each strand is a tube that spirals around the ring
class Strand extends THREE.Curve {
  constructor(radius, phase) {
    super()
    this.radius = radius
    this.phase = phase
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2
    const b = a * TWISTS + this.phase
    const r = this.radius + 0.04 * Math.cos(b)
    return target.set(r * Math.cos(a), r * Math.sin(a), 0.04 * Math.sin(b))
  }
}

export default function Wire({ radius, color }) {
  const strands = useMemo(
    () => Array.from({ length: STRANDS }, (_, i) =>
      new THREE.TubeGeometry(
        new Strand(radius, (i / STRANDS) * Math.PI * 2), 1200, 0.026, 6, true)),
    [radius]
  )
  return strands.map((geometry, i) => (
    <mesh key={i} geometry={geometry}>
      <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} />
    </mesh>
  ))
}
