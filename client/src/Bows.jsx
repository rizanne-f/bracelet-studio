import { useMemo } from 'react'
import * as THREE from 'three'

const Pearl = ({ color }) => (
  <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.15}
    clearcoat={1} iridescence={0.35} />
)

const puffy = { depth: 0.08, bevelThickness: 0.09, bevelSize: 0.05, bevelSegments: 8, curveSegments: 32 }

const ridge = (points) =>
  new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0.19)))

// Horizontal loops with two ribbon tails. Only the right half is drawn, then mirrored
export function Bow({ color }) {
  const parts = useMemo(() => {
    const loop = new THREE.Shape()
    loop.moveTo(0.06, 0.06)
    loop.bezierCurveTo(0.22, 0.34, 0.6, 0.42, 0.6, 0.02)
    loop.bezierCurveTo(0.62, -0.34, 0.24, -0.26, 0.06, -0.08)

    const tail = new THREE.Shape()
    tail.moveTo(0.02, -0.06)
    tail.lineTo(0.14, -0.08)
    tail.lineTo(0.48, -0.5)
    tail.quadraticCurveTo(0.42, -0.6, 0.34, -0.54)
    tail.quadraticCurveTo(0.3, -0.66, 0.21, -0.59)

    return {
      loop,
      tail,
      ridges: [
        ridge([[0.1, 0], [0.3, 0.08], [0.46, 0.05], [0.44, -0.08], [0.3, -0.11], [0.1, -0.04]]),
        ridge([[0.07, -0.12], [0.2, -0.32], [0.37, -0.5]]),
        ridge([[0.05, -0.16], [0.14, -0.35], [0.26, -0.53]])
      ]
    }
  }, [])

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          {[parts.loop, parts.tail].map((shape, i) => (
            <mesh key={i} position={[0, 0, 0.04]}>
              <extrudeGeometry args={[shape, puffy]} />
              <Pearl color={color} />
            </mesh>
          ))}
          {parts.ridges.map((curve, i) => (
            <mesh key={i}>
              <tubeGeometry args={[curve, 40, 0.022, 8, false]} />
              <Pearl color={color} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0, 0.18]} scale={[0.9, 1.1, 0.8]}>
        <sphereGeometry args={[0.13, 32, 32]} />
        <Pearl color={color} />
      </mesh>
    </group>
  )
}

// Loops on top and bottom, with the wire through the narrow middle
export function VerticalBow({ color }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.13, 0.2)
    s.bezierCurveTo(-0.16, 0.34, -0.45, 0.36, -0.38, 0.54)
    s.bezierCurveTo(-0.32, 0.68, -0.14, 0.64, -0.06, 0.6)
    s.bezierCurveTo(0.04, 0.72, 0.2, 0.68, 0.22, 0.6)
    s.bezierCurveTo(0.44, 0.62, 0.48, 0.42, 0.3, 0.36)
    s.quadraticCurveTo(0.14, 0.3, 0.13, 0.18)
    s.lineTo(0.13, -0.2)
    s.bezierCurveTo(0.16, -0.34, 0.45, -0.36, 0.38, -0.54)
    s.bezierCurveTo(0.32, -0.68, 0.18, -0.64, 0.1, -0.6)
    s.bezierCurveTo(0, -0.72, -0.18, -0.68, -0.2, -0.6)
    s.bezierCurveTo(-0.44, -0.62, -0.48, -0.42, -0.3, -0.36)
    s.quadraticCurveTo(-0.14, -0.3, -0.13, -0.2)
    return s
  }, [])

  return (
    <mesh position={[0, 0, -0.06]}>
      <extrudeGeometry args={[shape, { ...puffy, depth: 0.12, bevelThickness: 0.11 }]} />
      <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} />
    </mesh>
  )
}
