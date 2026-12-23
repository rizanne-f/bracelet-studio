import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { Bow, VerticalBow } from './Bows'

function Material({ color, clear, metal }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={metal ? 0.9 : 0}
      roughness={clear ? 0.05 : 0.25}
      transmission={clear ? 0.92 : 0}
      thickness={clear ? 0.4 : 0}
      ior={1.5}
      clearcoat={1}
    />
  )
}

function draw(text, color, blur) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 256, 256)
  g.filter = `blur(${blur}px)`
  g.fillStyle = color
  g.font = 'bold 180px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 128, 140)
  return new THREE.CanvasTexture(c)
}

// map = the paint, bump = the depth (dark is lower, white is higher)
function useLetter(text, color) {
  return useMemo(() => {
    const map = draw(text, color, 0)
    map.colorSpace = THREE.SRGBColorSpace
    return { map, bump: draw(text, '#000', 3) }
  }, [text, color])
}

function Cube({ text, color }) {
  const { map, bump } = useLetter(text, color)
  return (
    <group>
      <RoundedBox args={[0.52, 0.52, 0.52]} radius={0.08}>
        <meshStandardMaterial color="white" roughness={0.3} />
      </RoundedBox>
      {/* the wire runs left to right, so those two sides stay plain */}
      {[0, 1, 2, 3].map((n) => (
        <group key={n} rotation={[(n * Math.PI) / 2, 0, 0]}>
          <mesh position={[0, 0, 0.262]}>
            <planeGeometry args={[0.4, 0.4]} />
            <meshStandardMaterial map={map} bumpMap={bump} bumpScale={4} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function charmShape(type) {
  const s = new THREE.Shape()
  if (type === 'heart') {
    s.moveTo(0, -0.4)
    s.bezierCurveTo(-0.7, 0.05, -0.35, 0.55, 0, 0.2)
    s.bezierCurveTo(0.35, 0.55, 0.7, 0.05, 0, -0.4)
    return s
  }
  if (type === 'star') {
    const trace = (path, points) => {
      points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
      path.closePath()
      return path
    }
    trace(s, [[0, 0.6], [0.11, 0.12], [0.42, 0], [0.11, -0.13],
      [0, -1], [-0.11, -0.13], [-0.42, 0], [-0.11, 0.12]])
    s.holes.push(trace(new THREE.Path(), [[0, 0.33], [0.065, 0.065], [0.23, 0],
      [0.065, -0.07], [0, -0.55], [-0.065, -0.07], [-0.23, 0], [-0.065, 0.065]]))
    return s
  }
  const [points, outer, inner] = [10, 0.75, 0.5]
  for (let i = 0; i <= points * 2; i++) {
    const a = (i * Math.PI) / points + Math.PI / 2
    const r = i % 2 ? inner : outer
    const p = [Math.cos(a) * r, Math.sin(a) * r]
    i ? s.lineTo(...p) : s.moveTo(...p)
  }
  if (type === 'flower') {
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.33, 0, Math.PI * 2, true)
    s.holes.push(hole)
  }
  return s
}

const TOP = { star: 0.6, heart: 0.3 }

// Raised rim and bow that sit on the front of the metal heart
function HeartDetail({ shape }) {
  const silver = <Material color="#d8dbe0" metal />
  return (
    <group position={[0, 0, 0.11]}>
      <mesh>
        <tubeGeometry args={[shape, 100, 0.035, 8, true]} />
        {silver}
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.14, 0.07, 0.03]} rotation={[0, 0, side * 0.3]} scale={[1.3, 1, 0.9]}>
            <torusGeometry args={[0.075, 0.042, 12, 24]} />
            {silver}
          </mesh>
          <mesh position={[side * 0.08, -0.09, 0.03]} rotation={[0, 0, side * 0.55]} scale={[1, 1, 0.6]}>
            <cylinderGeometry args={[0.025, 0.065, 0.2, 12]} />
            {silver}
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.05, 0.06]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        {silver}
      </mesh>
    </group>
  )
}

// Rounded five-point outline. size sets how far out the ridge runs
const starCurve = (size) =>
  new THREE.CatmullRomCurve3(
    Array.from({ length: 50 }, (_, i) => {
      const a = (i / 50) * Math.PI * 2 + Math.PI / 2
      const r = size * (0.62 + 0.15 * Math.cos(5 * (a - Math.PI / 2)))
      return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0)
    }),
    true
  )

// Two ridges side by side, like the acrylic charm
function ClearStar({ bead }) {
  const curves = useMemo(() => [starCurve(1.05), starCurve(0.83)], [])
  return (
    <group position={[0, -1.19, 0]}>
      {curves.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 160, 0.085, 16, true]} />
          <Material {...bead} />
        </mesh>
      ))}
    </group>
  )
}

function Charm({ bead }) {
  const shape = useMemo(() => charmShape(bead.type), [bead.type])
  return (
    <group>
      {/* jump ring: the wire passes through it, angled so you can see it */}
      <mesh position={[0, -0.18, 0]} rotation={[0, Math.PI / 3, 0]}>
        <torusGeometry args={[0.28, 0.035, 12, 48]} />
        <Material color="#c9ccd1" metal />
      </mesh>
      {bead.type === 'flower' ? (
        <ClearStar bead={bead} />
      ) : (
        <>
      {/* small eyelet linking the charm to the jump ring */}
      <mesh position={[0, -0.5, 0]}>
        <torusGeometry args={[0.08, 0.032, 12, 32]} />
        <Material color="#c9ccd1" metal />
      </mesh>
      {/* hang the top of each shape from the bottom of the ring */}
      <mesh position={[0, -0.55 - TOP[bead.type], -0.04]}>
        <extrudeGeometry args={[shape, { depth: 0.08, bevelSize: 0.03, bevelThickness: 0.03 }]} />
        <Material {...bead} />
      </mesh>
          {bead.type === 'heart' && (
            <group position={[0, -0.55 - TOP.heart, -0.04]}>
              <HeartDetail shape={shape} />
            </group>
          )}
        </>
      )}
    </group>
  )
}

export default function Bead({ bead }) {
  if (bead.type === 'cube') return <Cube text={bead.text} color={bead.color} />

  if (bead.type === 'round')
    return (
      // a squashed ring, like a pony bead
      <mesh rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1.5]}>
        <torusGeometry args={[0.23, 0.17, 24, 48]} />
        <Material {...bead} />
      </mesh>
    )

  if (bead.type === 'bow') return <Bow color={bead.color} />
  if (bead.type === 'vbow') return <VerticalBow color={bead.color} />

  return <Charm bead={bead} />
}
