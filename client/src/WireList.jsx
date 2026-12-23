import { useState } from 'react'
import { getBead } from './beads'

// Pointer events work for both mouse and touch
export default function WireList({ beads, setBeads }) {
  const [dragging, setDragging] = useState(null)

  const move = (from, to) => {
    if (to < 0 || to >= beads.length || from === to) return false
    const next = [...beads]
    next.splice(to, 0, ...next.splice(from, 1))
    setBeads(next)
    return true
  }

  const onPointerMove = (e) => {
    if (dragging === null) return
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-index]')
    if (row && move(dragging, Number(row.dataset.index))) setDragging(Number(row.dataset.index))
  }

  return (
    <ul onPointerMove={onPointerMove} onPointerUp={() => setDragging(null)}
      onPointerCancel={() => setDragging(null)}>
      {beads.map((key, i) => {
        const bead = getBead(key)
        return (
          <li key={i} data-index={i} className={dragging === i ? 'dragging' : ''}>
            <button className="handle" aria-label={'Drag ' + bead.name + ', or use arrow keys'}
              onPointerDown={(e) => {
                e.target.releasePointerCapture(e.pointerId)
                setDragging(i)
              }}
              onKeyDown={(e) => {
                const step = { ArrowUp: -1, ArrowDown: 1 }[e.key]
                if (step) { e.preventDefault(); move(i, i + step) }
              }}>
              ⠿
            </button>
            <span className="dot" style={{ background: bead.color }} />
            <span className="label">{bead.name}</span>
            <button onClick={() => setBeads(beads.filter((_, j) => j !== i))}>Remove</button>
          </li>
        )
      })}
    </ul>
  )
}
