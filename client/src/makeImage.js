import { getBead, WIRES } from './beads'

const SIZE = 1200
const ROW = 52

// Takes a front-facing snapshot, even if the user has rotated the preview
function snapshot({ gl, scene, camera, size }) {
  const view = camera.clone()
  view.position.set(0, -0.6, 11)
  view.lookAt(0, -0.6, 0)
  view.aspect = 1
  view.updateProjectionMatrix()

  const ratio = gl.getPixelRatio()
  gl.setPixelRatio(1)
  gl.setSize(SIZE, SIZE, false)
  gl.render(scene, view)

  const copy = document.createElement('canvas')
  copy.width = copy.height = SIZE
  copy.getContext('2d').drawImage(gl.domElement, 0, 0)

  // put the live preview back
  gl.setPixelRatio(ratio)
  gl.setSize(size.width, size.height, false)
  gl.render(scene, camera)
  return copy
}

export default function makeImage(three, { beads, wire, name }) {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE + 230 + beads.length * ROW
  const g = canvas.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.drawImage(snapshot(three), 0, 0)

  const line = (text, y, font = '32px sans-serif', x = 80) => {
    g.fillStyle = '#4a1f33'
    g.font = font
    g.fillText(text, x, y, SIZE - x - 60)
  }

  const wireName = Object.keys(WIRES).find((k) => WIRES[k] === wire)
  line(name.trim() ? name.trim() + '’s bracelet' : 'Bracelet design', SIZE + 70, 'bold 52px sans-serif')
  line(`${wireName} wire. Beads from left to right:`, SIZE + 130)

  beads.forEach((key, i) => {
    const bead = getBead(key)
    const y = SIZE + 190 + i * ROW
    g.fillStyle = bead.color
    g.beginPath()
    g.arc(100, y - 11, 17, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = '#999'
    g.stroke()
    const color = bead.colorName ? ', ' + bead.colorName : ''
    line(`${i + 1}. ${bead.name}${color}`, y, '32px sans-serif', 140)
  })

  line('Created ' + new Date().toLocaleDateString(), canvas.height - 30, '24px sans-serif')
  return canvas.toDataURL('image/png')
}
