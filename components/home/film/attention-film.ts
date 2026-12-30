import { FILM_FRAGMENT, FILM_VERTEX } from '@/components/home/film/film-shader'

const POINTS = { wide: 64000, tall: 30000 }
/** Where each scene is fully formed along the scroll, with a hold after it. */
const HOLDS = [0.1, 0.27, 0.38, 0.55, 0.66, 0.84] as const

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value))

/** Scroll progress (0 to 1) to scene (0 to 3): moves, then holds. */
export function sceneAt(progress: number) {
  const step = (from: number, to: number) =>
    clamp((progress - from) / (to - from))
  return (
    step(HOLDS[0], HOLDS[1]) +
    step(HOLDS[2], HOLDS[3]) +
    step(HOLDS[4], HOLDS[5])
  )
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/** Repeatable, so every visit draws the same eye. */
function seeds(count: number) {
  const data = new Float32Array(count * 8)
  let state = 0x9e3779b9
  for (let index = 0; index < data.length; index += 1) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    data[index] = (state >>> 0) / 4294967296
  }
  return data
}

/**
 * Draws the film behind the captions and tells the section which scene is on
 * (`data-scene`). Scroll is the only control; the pointer is a guest. Draws
 * nothing while off screen, and thins the crowd if a device cannot keep up.
 * Returns the cleanup.
 */
export function runAttentionFilm(
  canvas: HTMLCanvasElement,
  section: HTMLElement,
) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  })
  const giveUp = () => {
    section.dataset.film = 'still'
  }
  if (!gl) {
    giveUp()
    return () => {}
  }

  let program: WebGLProgram | null = null
  let uniforms: Record<string, WebGLUniformLocation | null> = {}
  let buffer: WebGLBuffer | null = null
  let count = 0
  let drawn = 0

  // The driver compiles beside the page: asking for the result before it is
  // ready would hold up the scroll.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  let linking: WebGLProgram | null = null

  const compileFilm = () => {
    const vertex = compile(gl, gl.VERTEX_SHADER, FILM_VERTEX)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FILM_FRAGMENT)
    program = null
    linking = gl.createProgram()
    if (!vertex || !fragment || !linking) return giveUp()
    gl.attachShader(linking, vertex)
    gl.attachShader(linking, fragment)
    gl.linkProgram(linking)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    whenCompiled()
  }
  const whenCompiled = () => {
    poll = 0
    if (!linking || gl.isContextLost()) return
    if (
      parallel &&
      !gl.getProgramParameter(linking, parallel.COMPLETION_STATUS_KHR)
    ) {
      poll = requestAnimationFrame(whenCompiled)
      return
    }
    if (!gl.getProgramParameter(linking, gl.LINK_STATUS)) return giveUp()
    setup(linking)
    linking = null
    resize()
    // One point now, so the first real frame has nothing left to prepare.
    gl.drawArrays(gl.POINTS, 0, 1)
    wake()
  }
  const setup = (ready: WebGLProgram) => {
    program = ready
    gl.useProgram(program)
    uniforms = {}
    for (const name of [
      'uTime',
      'uScene',
      'uAspect',
      'uDpr',
      'uNight',
      'uBlink',
      'uTall',
      'uHeight',
      'uPointer',
      'uGaze',
      'uPresence',
    ]) {
      uniforms[name] = gl.getUniformLocation(program, name)
    }
    count = window.innerWidth < 768 ? POINTS.tall : POINTS.wide
    drawn = count
    buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, seeds(count), gl.STATIC_DRAW)
    for (const slot of [0, 1]) {
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 32, slot * 16)
    }
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  let raf = 0
  let poll = 0
  let visible = false
  let previous = 0
  let clock = 0
  let scene = -1
  let slow = 0
  let pace = 16
  let paceBefore = 0
  let settled = false
  let aspect = 1
  let night = document.documentElement.classList.contains('dark') ? 1 : 0
  let blinkAt = 2.4
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, target: 0 }
  const gaze = { x: 0, y: 0 }

  const resize = () => {
    if (!program) return
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    const width = Math.round(canvas.clientWidth * ratio)
    const height = Math.round(canvas.clientHeight * ratio)
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    aspect = width / height
    gl.viewport(0, 0, width, height)
    gl.uniform1f(uniforms.uAspect, aspect)
    gl.uniform1f(uniforms.uTall, aspect < 0.85 ? 1 : 0)
    gl.uniform1f(uniforms.uDpr, ratio)
    gl.uniform1f(uniforms.uHeight, canvas.clientHeight)
  }

  const tick = (now: number) => {
    raf = 0
    if (!visible) return
    const elapsed = Math.min(64, now - (previous || now))
    previous = now
    clock += elapsed / 1000

    const rect = section.getBoundingClientRect()
    const run = Math.max(1, rect.height - canvas.clientHeight)
    const target = sceneAt(clamp(-rect.top / run))
    scene =
      scene < 0
        ? target
        : scene + (target - scene) * (1 - Math.exp(-elapsed / 110))
    if (Math.abs(target - scene) < 0.0005) scene = target
    const beat = String(Math.round(scene))
    if (section.dataset.scene !== beat) section.dataset.scene = beat
    // The captions go on while the picture is still being prepared.
    if (!program) return

    const follow = 1 - Math.exp(-elapsed / 90)
    pointer.x += (pointer.tx - pointer.x) * follow
    pointer.y += (pointer.ty - pointer.y) * follow
    pointer.on += (pointer.target - pointer.on) * follow
    // With no pointer the eye looks about on its own.
    const idle = 1 - pointer.on
    const lookX =
      pointer.on * clamp(pointer.x / aspect, -1, 1) +
      idle * Math.sin(clock * 0.7) * 0.6
    const lookY =
      pointer.on * clamp(pointer.y, -1, 1) +
      idle * Math.sin(clock * 0.43 + 1) * 0.35
    gaze.x += (lookX - gaze.x) * follow
    gaze.y += (lookY - gaze.y) * follow
    if (clock > blinkAt + 0.34)
      blinkAt = clock + 2.2 + ((clock * 7.13) % 1) * 3.4
    const blink = clamp(1 - Math.abs((clock - blinkAt) / 0.17 - 1))

    const nightTarget = document.documentElement.classList.contains('dark')
      ? 1
      : 0
    night += (nightTarget - night) * follow

    gl.uniform1f(uniforms.uTime, clock)
    gl.uniform1f(uniforms.uScene, scene)
    gl.uniform1f(uniforms.uNight, night)
    gl.uniform1f(uniforms.uBlink, blink * blink * (3 - 2 * blink))
    gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y)
    gl.uniform2f(uniforms.uGaze, gaze.x, gaze.y)
    gl.uniform1f(uniforms.uPresence, pointer.on)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, drawn)
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true'

    // Seeds are random in order, so drawing fewer thins every shape evenly.
    // If thinning did not help, the browser caps the frame rate (a phone
    // saving battery): give the points back and stop trying.
    pace += (elapsed - pace) * 0.1
    slow = elapsed > 26 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 24 && !settled) {
      slow = 0
      if (paceBefore && pace > paceBefore * 0.85) {
        drawn = count
        settled = true
      } else if (drawn > 12000) {
        paceBefore = pace
        drawn = Math.round(drawn * 0.6)
      }
    }
    wake()
  }
  function wake() {
    if (!raf && visible) raf = requestAnimationFrame(tick)
  }

  const onPointer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer.tx = (((event.clientX - rect.left) / rect.width) * 2 - 1) * aspect
    pointer.ty = 1 - ((event.clientY - rect.top) / rect.height) * 2
    if (pointer.target === 0) {
      pointer.x = pointer.tx
      pointer.y = pointer.ty
    }
    pointer.target = 1
  }
  const onLeave = () => {
    pointer.target = 0
  }
  const onLost = (event: Event) => {
    event.preventDefault()
    program = null
    linking = null
  }
  const onRestored = () => {
    compileFilm()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    previous = 0
    wake()
  })
  observer.observe(section)
  const sizes = new ResizeObserver(() => {
    resize()
    wake()
  })
  sizes.observe(canvas)
  section.addEventListener('pointermove', onPointer, { passive: true })
  section.addEventListener('pointerdown', onPointer, { passive: true })
  section.addEventListener('pointerleave', onLeave)
  section.addEventListener('pointercancel', onLeave)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  compileFilm()

  return () => {
    visible = false
    if (poll) cancelAnimationFrame(poll)
    gl.deleteBuffer(buffer)
    gl.useProgram(null)
    gl.deleteProgram(linking)
    gl.deleteProgram(program)
    delete canvas.dataset.ready
    linking = null
    if (raf) cancelAnimationFrame(raf)
    observer.disconnect()
    sizes.disconnect()
    section.removeEventListener('pointermove', onPointer)
    section.removeEventListener('pointerdown', onPointer)
    section.removeEventListener('pointerleave', onLeave)
    section.removeEventListener('pointercancel', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
  }
}
