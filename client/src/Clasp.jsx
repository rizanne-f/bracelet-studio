import { useMemo } from 'react'
import * as THREE from 'three'

// Criss-cross lines that give the middle its diamond texture
function useKnurl() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 64, 64)
    g.strokeStyle = '#000'
    g.lineWidth = 8
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(64, 64)
    g.moveTo(64, 0)
    g.lineTo(0, 64)
    g.stroke()
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(12, 4)
    return t
  }, [])
}

export default function Clasp({ position, color }) {
  const knurl = useKnurl()
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.14, 0.14, 1.1, 32]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.175, 0.175, 0.45, 48]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.45}
          bumpMap={knurl} bumpScale={6} />
      </mesh>
    </group>
  )
}
