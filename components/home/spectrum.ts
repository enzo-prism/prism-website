// Light is painted separately from the crystal. This same frame function
// renders the server fallback and every live frame, in 1600 × 1000 units.
export const wavelengths = {
  website: 0.73,
  content: 0.13,
  ads: 0.46,
  aeo: 0.94,
}

// Optical sampling colors, ordered from the warm to the cool rim.
const spectrum = [
  [255, 68, 47],
  [255, 135, 61],
  [255, 211, 133],
  [251, 255, 204],
  [99, 255, 191],
  [59, 216, 255],
  [57, 126, 255],
  [121, 85, 255],
  [195, 94, 255],
]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function color(u: number) {
  const s = u * (spectrum.length - 1)
  const i = Math.min(Math.floor(s), spectrum.length - 2)
  return (
    'rgb(' +
    spectrum[i]
      .map((c, j) => Math.round(mix(c, spectrum[i + 1][j], s - i)))
      .join(',') +
    ')'
  )
}

// Stable samples prevent flicker and keep the poster deterministic.
const noise = (n: number) => {
  const v = Math.sin(n * 152.392 + 1.32) * 18493.417
  return v - Math.floor(v)
}
const dust = Array.from({ length: 130 }, (_, i) => ({
  x: noise(i + 4) * 1600,
  y: noise(i + 35) * 1000,
  size: noise(i + 9) ** 3 * 2 + 0.55,
  phase: noise(i) * Math.PI * 2,
}))

// Reuse the stable optical samples. Only recompute the palette when
// moving between service bands, keeping the same rounding and positions.
const samples = Array.from({ length: 145 }, (_, i) => ({
  u: i / 144,
  seed: noise(i),
  offset: noise(i + 3) * 1424,
  dash: [4 + noise(i) * 32, 1370],
}))
let cachedFocus = -1
let cachedAmount = -1
const hues: string[] = []
const reflections: string[] = []

export function paintSpectrum(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  seconds = 0,
  pan = 0,
  tilt = 0,
  focus = 0,
  amount = 0,
) {
  const { width, height } = ctx.canvas
  ctx.setTransform(width / 1600, 0, 0, height / 1000, 0, 0)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, 1600, 1000)
  ctx.globalCompositeOperation = 'lighter'
  const { sin, cos, PI } = Math
  function glow(
    x: number,
    y: number,
    rx: number,
    ry: number,
    tint: string,
    strength: number,
  ) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    light.addColorStop(0, tint)
    light.addColorStop(1, 'transparent')
    ctx.globalAlpha = strength
    ctx.fillStyle = light
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  function stroke(tint: string, weight: number, opacity: number) {
    ctx.strokeStyle = tint
    ctx.lineWidth = weight
    ctx.globalAlpha = opacity
    ctx.stroke()
  }
  // The light enters on the left bevel. The linked exit tracks the slope
  // of the opposite face as the point of incidence travels up and down.
  const wave = seconds * 0.57
  const hit = 450 + sin(wave) * 23 + tilt * 59
  const enter = 522 - (hit - 450) * 0.49
  const exitY = 422 + sin(wave + 0.35) * 34 + tilt * 85
  const exit = 942 + (exitY - 422) * 0.79
  const pulse = (seconds % 6.8) / 2.8
  const power = Math.exp(-(((pulse - 0.5) * 10) ** 2))
  if (focus !== cachedFocus || amount !== cachedAmount) {
    cachedFocus = focus
    cachedAmount = amount
    for (let i = 0; i <= 144; i++)
      hues[i] = color(mix(samples[i].u, focus, amount * 0.86))
    for (let i = 0; i < 15; i++)
      reflections[i] = color(mix(1 - i / 14, focus, amount * 0.86))
  }
  const tint = color(focus)
  glow(780, 500, 590, 490, 'rgb(67, 98, 221)', 0.065)
  glow(650, 860, 530, 130, 'rgb(61, 106, 248)', 0.11)
  // Soft caustic reflected beneath the floating glass.
  for (let i = 0; i < 15; i++) {
    const u = i / 14
    const offset = sin(u * 6 + wave) * 24 + pan * 36
    const hue = reflections[i]
    glow(
      471 + u * 571 + offset,
      909 + offset * 0.2,
      136,
      14 + 14 * sin(u * PI),
      hue,
      0.065,
    )
    glow(471 + u * 571 + offset, 909 + offset * 0.2, 108, 4, hue, 0.037)
  }
  glow(1150, 385, 390, 380, 'rgb(255, 122, 83)', 0.05 * (1 - amount))
  glow(1150, 385, 390, 380, tint, 0.18 * amount)
  for (const point of dust) {
    const { x, y, phase, size } = point
    const brightness = (0.5 + 0.5 * sin(phase + seconds * 0.9)) ** 2
    ctx.globalAlpha =
      (0.08 + brightness * 0.65) * Math.min(1, y / 160, (1000 - y) / 170)
    ctx.fillStyle = 'rgb(200,220,255)'
    ctx.beginPath()
    ctx.arc(
      x + pan * size * 7,
      y + tilt * size * 7 - 13 * sin(phase + wave * 0.5),
      size,
      0,
      PI * 2,
    )
    ctx.fill()
  }

  // White filaments fold over one another on the way to the entry point.
  for (let i = 0; i < 52; i++) {
    const u = i / 51 - 0.5
    const offset = sin(wave + u * 4) * 72
    ctx.beginPath()
    ctx.moveTo(-10, 585 + u * 295 + pan * 100)
    ctx.bezierCurveTo(
      250,
      565 - offset + u * 120,
      330,
      hit - 22 + offset + u * 60,
      enter,
      hit + u * 6,
    )
    stroke(
      'rgb(183,211,255)',
      i % 9 === 0 ? 22 : 1.4,
      i % 9 === 0 ? 0.055 : 0.12 + samples[i].seed * 0.36,
    )
  }
  ctx.beginPath()
  ctx.moveTo(enter, hit)
  ctx.lineTo(exit, exitY)
  stroke('rgb(117,153,255)', 24, 0.075)
  stroke('rgb(181,215,255)', 7, 0.21)
  stroke('white', 1.7, 0.82)
  // A folded sheet of light. The second control point turns the fan
  // through itself, so the bright caustics are where real paths converge.
  const phase = wave + pan * 0.84
  for (let i = 0; i <= 144; i++) {
    const { u, seed, offset, dash } = samples[i]
    const edge = u * 2 - 1
    const twist = sin(u * PI * 2 + phase) * 89
    const hue = hues[i]
    const y1 = exitY + edge * 119 + twist * 0.2
    const y2 = 500 + edge * 398 + cos(phase + u * 5.1) * 170 + pan * 74
    const y3 = 436 + edge * 300 + sin(phase * 0.8 + u * 5.8) * 110 + tilt * 83
    if (i % 3 === 0) {
      ctx.beginPath()
      ctx.moveTo(enter, hit)
      ctx.lineTo(exit + edge * 22, exitY + edge * 26)
      stroke(hue, 1.9, 0.19)
    }
    ctx.beginPath()
    ctx.moveTo(exit + edge * 9, exitY + edge * 12)
    ctx.bezierCurveTo(exit + 220, y1, 1240 + twist, y2, 1620, y3)
    const peak = 0.55 + 0.45 * cos(34 * u + phase)
    const intensity = 0.11 + 0.39 * peak * peak + 0.21 * seed
    if (i % 4 === 0) stroke(hue, 42, 0.018 + peak * 0.024)
    if (i % 2 === 0) stroke(hue, 10, 0.068 + peak * 0.1)
    stroke(hue, i % 7 === 0 ? 2.65 : 1.25, intensity)
    if (i % 6 === 0) {
      ctx.setLineDash(dash)
      ctx.lineDashOffset = -((seconds * (145 + 85 * seed) + offset) % 1460)
      stroke('white', 1.7, 0.76)
      ctx.setLineDash([])
    }
  }
  // A pulse crosses the two facets and briefly lights the hot spot.
  if (pulse < 1) {
    const x = pulse * 1630
    const u = Math.max(0, Math.min(1, (x - enter) / (exit - enter)))
    const y = mix(hit, exitY, u)
    const brightness = Math.min(1, Math.max(0, 1 - Math.abs(x - 730) / 330))
    glow(x, y, 115, 10, 'white', brightness * 0.8)
  }
  for (const [x, y] of [
    [enter, hit],
    [exit, exitY],
  ]) {
    glow(x, y, 122, 98, 'rgb(115,143,245)', 0.29 + power * 0.19)
    glow(x, y, 110, 6, 'white', 0.53 + power * 0.25)
    glow(x, y, 7, 74, 'white', 0.35 + power * 0.29)
    glow(x, y, 27, 25, 'white', 0.94)
  }
  // Narrow highlights trace the polished rim.
  for (const [x, y, t] of [
    [718, 125, 0],
    [400, 786, 1.9],
    [1073, 679, 3.7],
    [822, 727, 5.1],
  ]) {
    const flash = (0.5 + 0.5 * cos(wave * 1.6 + t + pan)) ** 9
    glow(x, y, 80, 3, 'white', flash * 0.74)
    glow(x, y, 3, 45, 'white', flash * 0.55)
    glow(x, y, 36, 36, 'rgb(198,221,255)', flash * 0.6)
  }
}
