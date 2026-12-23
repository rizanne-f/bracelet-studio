import { useState } from 'react'
import { BEADS, WIRES } from './beads'
import { PALETTES } from './palettes'
import Swatches from './Swatches'

const CHARACTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789']

function Row({ id, label = BEADS[id].name, add, children, letter, colored = true }) {
  const palette = colored ? PALETTES[id] : {}
  const [color, setColor] = useState(Object.values(palette)[0])
  const soldOut = colored && !color
  const key = colored ? [id, color, letter].filter(Boolean).join('|') : id
  return (
    <li>
      <span className="label">{label}</span>
      {children}
      {colored && !soldOut && (
        <Swatches label={label} palette={palette} value={color} onChange={setColor} />
      )}
      <button disabled={soldOut} onClick={() => add(key)}>
        {soldOut ? 'Sold out' : 'Add'}
      </button>
    </li>
  )
}

export default function Sidebar({ wire, setWire, add }) {
  const [letter, setLetter] = useState('A')

  return (
    <>
      <h2>Wires</h2>
      <ul>
        {Object.entries(WIRES).map(([name, color]) => (
          <li key={name}>
            <span className="label">{name} wire</span>
            <button aria-pressed={wire === color} onClick={() => setWire(color)}>
              {wire === color ? 'Selected' : 'Select'}
            </button>
          </li>
        ))}
      </ul>

      <h2>Beads</h2>
      <ul>
        <Row id="clear" add={add} />
        <Row id="solid" add={add} />
      </ul>

      <h2>Bows</h2>
      <ul>
        <Row id="vbow" add={add} />
        <Row id="bow" add={add} />
      </ul>

      <h2>Cubes</h2>
      <h3>Symbols</h3>
      <ul>
        <Row id="symbol" add={add} />
        <Row id="letter" label="Letter selector" letter={letter} add={add}>
          <select aria-label="Letter" value={letter} onChange={(e) => setLetter(e.target.value)}>
            {CHARACTERS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Row>
      </ul>

      <h2>Charms</h2>
      <ul>
        {['heart', 'star', 'flower'].map((id) => (
          <Row key={id} id={id} colored={false} add={add} />
        ))}
      </ul>
    </>
  )
}
