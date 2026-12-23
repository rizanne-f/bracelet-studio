export const R = 2.4
const LIMIT = Math.PI - 0.75 / R // beads stop before the clasp

// How far apart two beads must stay, as an angle on the ring
function gap(a, b) {
  let d = (a.width + b.width) / 2
  if (a.body && b.body) d = (a.body + b.body) / 2 / 1.35 // charms fan out below the wire
  else if (a.body && b.type.includes('bow')) d = (a.body * 0.8 + b.width) / 2
  else if (b.body && a.type.includes('bow')) d = (b.body * 0.8 + a.width) / 2
  return d / R
}

export function createState(items) {
  // neighbors, plus every pair of charms even with beads in between
  const pairs = []
  items.forEach((a, i) => items.forEach((b, j) => {
    if (j === i + 1 || (j > i && a.body && b.body)) pairs.push([i, j, gap(a, b)])
  }))
  let used = -items.reduce((s, b) => s + b.width, 0) / 2
  const angle = items.map((b) => {
    used += b.width
    return (used - b.width / 2) / R // 0 = bottom of the ring
  })
  return { items, pairs, angle, speed: angle.map(() => 0),
    swing: angle.map(() => 0), swingSpeed: angle.map(() => 0) }
}

export function step(s, dt, push = 0, tilt = 0) {
  const before = [...s.angle]
  s.angle.forEach((a, i) => {
    s.speed[i] += (-8 * Math.sin(a) / R) * dt + push
    s.speed[i] *= Math.exp(-3 * dt)
    s.angle[i] += s.speed[i] * dt

    s.swingSpeed[i] += -30 * Math.sin(s.swing[i]) * dt + tilt * 40
    s.swingSpeed[i] *= Math.exp(-2.5 * dt)
    s.swing[i] = Math.max(-0.7, Math.min(0.7, s.swing[i] + s.swingSpeed[i] * dt))
  })

  // push overlapping beads apart, keeping their order
  for (let n = 0; n < 40; n++) {
    s.pairs.forEach(([i, j, min]) => {
      const overlap = min - (s.angle[j] - s.angle[i])
      if (overlap > 0) {
        s.angle[i] -= overlap / 2
        s.angle[j] += overlap / 2
      }
    })
    s.angle.forEach((a, i) => { s.angle[i] = Math.max(-LIMIT, Math.min(LIMIT, a)) })
  }
  s.angle.forEach((a, i) => { s.speed[i] = (a - before[i]) / dt })
}

// Stop all movement, for a clean saved image
export function settle(s) {
  for (let n = 0; n < 400; n++) step(s, 1 / 60)
  s.swing.fill(0)
  s.swingSpeed.fill(0)
  s.speed.fill(0)
}
