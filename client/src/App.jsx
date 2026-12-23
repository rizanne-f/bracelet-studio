import { useState, useEffect, useRef } from 'react'
import makeImage from './makeImage'
import Preview from './Preview'
import Sidebar from './Sidebar'
import WireList from './WireList'
import { WIRES, MAX_LENGTH, getBead, totalWidth } from './beads'

const stored = () => {
  try { return JSON.parse(localStorage.getItem('draft-v2')) || [] } catch { return [] }
}

export default function App() {
  const [beads, setBeads] = useState(stored)
  const [wire, setWire] = useState(WIRES.Pink)
  const [name, setName] = useState('')
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => localStorage.setItem('draft-v2', JSON.stringify(beads)), [beads])

  const add = (key) => {
    if (totalWidth([...beads, key]) > MAX_LENGTH)
      return setMessage('The bracelet is full. Remove a bead first.')
    if ([...beads, key].filter((k) => getBead(k).body).length > 3)
      return setMessage('You can add up to 3 charms.')
    setMessage('')
    setBeads([...beads, key])
  }

  const threeRef = useRef(null)
  const restRef = useRef(null)
  const [shake, setShake] = useState(0)
  const [image, setImage] = useState('')

  // redraw the image when the design is finalized or the name changes
  useEffect(() => {
    if (!done) return
    restRef.current()
    setImage(makeImage(threeRef.current.get(), { beads, wire, name }))
  }, [done, name, beads, wire])

  return (
    <main>
      <section className="preview">
        <Preview beads={beads} wire={wire} threeRef={threeRef}
          shake={shake} restRef={restRef} />
        <button className="shake" onClick={() => setShake(shake + 1)}>Shake</button>
      </section>

      <section className="panel">
        <h1>{done ? 'Your bracelet' : 'Make your bracelet'}</h1>
        <p role="status">{message}</p>

        {done ? (
          <>
            <input aria-label="Your name" placeholder="Your name (optional)" value={name}
              maxLength={40} onChange={(e) => setName(e.target.value)} />
            {image && <img className="result" src={image} alt="Your bracelet design and bead list" />}
            <div className="row">
              <a className="primary" href={image} download="my-bracelet.png">Save image</a>
              <button onClick={() => setDone(false)}>Keep editing</button>
            </div>
            <p>On a phone, you can also press and hold the image to save it.</p>
          </>
        ) : (
          <>
            <Sidebar wire={wire} setWire={setWire} add={add} />

            <h2>On the wire</h2>
            <p>{beads.length ? 'Drag ⠿ to rearrange. Top is leftmost.' : 'Add a bead to start.'}</p>
            <WireList beads={beads} setBeads={setBeads} />
            <button className="primary" disabled={!beads.length}
              onClick={() => { setDone(true); setMessage('') }}>
              Finalize design
            </button>
          </>
        )}
      </section>
    </main>
  )
}
