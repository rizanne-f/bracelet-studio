import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import Bead from './Bead'
import { getBead } from './beads'
import { R, createState, step, settle } from './physics'

export default function Beads({ beads, shake, restRef }) {
  const state = useMemo(() => createState(beads.map(getBead)), [beads])
  const groups = useRef([])
  const swings = useRef([])
  const last = useRef(null)

  const place = () => state.angle.forEach((a, i) => {
    const angle = a - Math.PI / 2
    groups.current[i]?.position.set(R * Math.cos(angle), R * Math.sin(angle), 0)
    groups.current[i]?.rotation.set(0, 0, a)
    if (state.items[i].body) swings.current[i]?.rotation.set(state.swing[i], 0, 0)
  })

  useEffect(() => {
    place()
    restRef.current = () => { settle(state); place() }
  }, [state])

  // Shake button: kick every bead and charm
  useEffect(() => {
    if (!shake) return
    state.speed.forEach((_, i) => {
      state.speed[i] += shake % 2 ? 2.5 : -2.5
      state.swingSpeed[i] += 4
    })
  }, [shake])

  useFrame(({ camera }, delta) => {
    // how far the view turned since the last frame
    const view = { side: Math.atan2(camera.position.x, camera.position.z),
      up: Math.asin(camera.position.y / camera.position.length()) }
    const prev = last.current || view
    last.current = view
    const limit = (v) => Math.max(-0.1, Math.min(0.1, v))
    const side = limit(view.side - prev.side)
    const up = limit(view.up - prev.up)
    step(state, Math.min(delta, 1 / 30), -side * 1.5, up)
    place()
  })

  return state.items.map((bead, i) => (
    <group key={i} ref={(el) => (groups.current[i] = el)}>
      <group ref={(el) => (swings.current[i] = el)}>
        <Bead bead={bead} />
      </group>
    </group>
  ))
}
