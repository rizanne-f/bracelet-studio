import { PALETTES } from './palettes'

// width = how much room a bead takes on the wire
export const BEADS = {
  clear: { name: 'Transparent', type: 'round', color: '#ffc2d8', clear: true, width: 0.62 },
  solid: { name: 'Solid', type: 'round', color: '#f2638f', width: 0.62 },
  vbow: { name: 'Bow vertical', type: 'vbow', color: '#f4609a', width: 0.95 },
  bow: { name: 'Bow horizontal', type: 'bow', color: '#f7a8c4', width: 1.25 },
  symbol: { name: 'Heart', type: 'cube', text: '♥', color: '#f0258a', width: 0.56 },
  letter: { name: 'Letter', type: 'cube', color: '#222222', width: 0.56 },
  heart: { name: 'Metal heart with bow', type: 'heart', body: 1.0, color: '#c9ccd1', metal: true, width: 0.3 },
  star: { name: 'Star metal', type: 'star', body: 0.85, color: '#c9ccd1', metal: true, width: 0.3 },
  flower: { name: 'Clear star', type: 'flower', body: 2.2, color: '#ffffff', clear: true, width: 0.3 }
}

export const WIRES = { Pink: '#f0b4c4', White: '#eeeeee' }
export const MAX_LENGTH = 6.5

// A bead on the wire is saved as "id|color|letter"
export const getBead = (key) => {
  const [id, color, text] = key.split('|')
  const base = BEADS[id]
  const colorName = Object.entries(PALETTES[id] || {}).find(([, c]) => c === color)?.[0]
  return {
    ...base,
    colorName,
    color: color || base.color,
    text: text || base.text,
    name: text ? 'Letter ' + text : base.name
  }
}

export const totalWidth = (keys) =>
  keys.reduce((sum, k) => sum + getBead(k).width, 0)
