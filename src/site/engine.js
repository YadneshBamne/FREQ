import Lenis from 'lenis'
import { FRAG, VERT } from './shader'
import { SECTIONS, POSES } from './content'

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mix = (a, b, t) => a + (b - a) * t
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
const css = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`

const PAL = SECTIONS.map((s) => ({ ...s, bgC: hex(s.bg), coreC: hex(s.core), glowC: hex(s.glow), fgC: hex(s.fg) }))
let scale = 0.5                   // the shape is soft: render at half size, the browser scales it up smoothly (lowered automatically on slow GPUs)

// Wires the fixed background canvas, Lenis smooth scrolling and the per-section parallax together.
// All of it is driven from a single requestAnimationFrame loop; every value is a pure function of the scroll
// position (and the clock), so nothing lags behind the page.
export function startSite({ canvas, root, sections }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const lenis = reduced ? null : new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 })

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  let program = null, buffer = null, shaders = []
  const U = {}
  if (gl) {
    try {
      const compile = (type, src) => {
        const s = gl.createShader(type); shaders.push(s)
        gl.shaderSource(s, src); gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
        return s
      }
      program = gl.createProgram()
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
      gl.useProgram(program)
      buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const a = gl.getAttribLocation(program, 'a')
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      for (const n of ['uRes', 'uTime', 'uIntro', 'uCenter', 'uScale', 'uAmt', 'uMouse', 'uP', 'uRad', 'uStem', 'uBg', 'uCore', 'uGlow']) U[n] = gl.getUniformLocation(program, n)
    } catch (e) {
      console.error('FREQ background:', e)
      program = null
    }
  }
  const hasGL = !!(gl && program)
  if (!hasGL) root.dataset.nogl = ''

  // ---- measurements, taken once and on resize (never inside the frame loop) ----
  let tops = [], vh = innerHeight, vw = innerWidth
  const pars = [...root.querySelectorAll('[data-par]')].map((el) => ({ el, mid: 0, speed: parseFloat(el.dataset.par) || 0, on: false }))
  function measure() {
    vh = innerHeight; vw = innerWidth
    const y0 = scrollY
    tops = sections.map((el) => el.getBoundingClientRect().top + y0)
    for (const p of pars) { const r = p.el.parentElement.getBoundingClientRect(); p.mid = r.top + y0 + r.height / 2 }
    if (hasGL) {
      canvas.width = Math.max(2, Math.round(vw * scale)); canvas.height = Math.max(2, Math.round(vh * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
  }
  measure()
  let rz
  const onResize = () => { clearTimeout(rz); rz = setTimeout(measure, 120) }
  addEventListener('resize', onResize)
  const ro = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(measure, 60) })
  ro.observe(document.body)
  const io = new IntersectionObserver((es) => es.forEach((e) => { const p = pars.find((q) => q.el.parentElement === e.target); if (p) p.on = e.isIntersecting }), { rootMargin: '20% 0px' })
  pars.forEach((p) => io.observe(p.el.parentElement))

  // ---- pointer ----
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => { mouse.tx = e.clientX / vw - 0.5; mouse.ty = 0.5 - e.clientY / vh }
  addEventListener('pointermove', onMove, { passive: true })

  // ---- the scroll state: which section we are in, blended across each boundary ----
  const P = new Float32Array(18), R = new Float32Array(9), stem = new Float32Array(3)
  let lastFg = '', lastBg = ''
  let slow = 0, prev = 0, frames = 0
  function frame(now) {
    // adaptive quality: if frames keep taking longer than ~22ms, drop the render resolution a step
    if (hasGL && prev && frames++ > 20) { slow = now - prev > 22 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && scale > 0.3) { scale = Math.max(0.3, scale - 0.1); slow = 0; frames = 0; measure() } }
    prev = now
    if (lenis) lenis.raf(now)
    const y = lenis ? lenis.scroll : scrollY
    const yc = y + vh * 0.5, Z = vh * 0.6
    let s = 0
    for (let k = 1; k < tops.length; k++) s += sm(tops[k] - Z, tops[k] + Z, yc)
    const i = Math.min(PAL.length - 1, Math.floor(s)), j = Math.min(PAL.length - 1, i + 1), f = s - i
    const A = PAL[i], B = PAL[j]

    const fg = css(mix3(A.fgC, B.fgC, f))
    if (fg !== lastFg) { root.style.setProperty('--fg', fg); lastFg = fg }
    const bg = css(mix3(A.bgC, B.bgC, f))
    if (bg !== lastBg) { root.style.setProperty('--bg', bg); lastBg = bg }

    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06

    if (hasGL) {
      const aspect = vw / vh, narrow = aspect < 1
      const PA = POSES[A.k], PB = POSES[B.k], tt = reduced ? 0 : now / 1000
      for (let n = 0; n < 18; n++) P[n] = mix(PA.P[n], PB.P[n], f)
      for (let n = 0; n < 9; n++) R[n] = mix(PA.R[n], PB.R[n], f)
      for (let n = 0; n < 3; n++) stem[n] = mix(PA.stem[n], PB.stem[n], f)
      // the form breathes: every point drifts a little, out of phase
      for (let n = 0; n < 9; n++) { P[n * 2] += 0.012 * Math.sin(tt * 0.55 + n * 0.9); P[n * 2 + 1] += 0.016 * Math.sin(tt * 0.45 + n * 1.1) }
      const intro = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, Math.max(0, (now - 150) / 2200)), 3)
      gl.uniform2f(U.uRes, canvas.width, canvas.height)
      gl.uniform1f(U.uTime, tt)
      gl.uniform1f(U.uIntro, intro)
      gl.uniform2f(U.uCenter, 0, mix(A.cy, B.cy, f))
      gl.uniform1f(U.uScale, mix(A.scale, B.scale, f) * (narrow ? 0.62 : 1))
      gl.uniform1f(U.uAmt, mix(PA.amt, PB.amt, f))
      gl.uniform2f(U.uMouse, reduced ? 0 : mouse.x, reduced ? 0 : mouse.y)
      gl.uniform2fv(U.uP, P)
      gl.uniform1fv(U.uRad, R)
      gl.uniform3fv(U.uStem, stem)
      gl.uniform3fv(U.uBg, mix3(A.bgC, B.bgC, f))
      gl.uniform3fv(U.uCore, mix3(A.coreC, B.coreC, f))
      gl.uniform3fv(U.uGlow, mix3(A.glowC, B.glowC, f))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    if (!reduced) for (const p of pars) if (p.on) p.el.style.transform = `translate3d(0,${((p.mid - yc) * p.speed).toFixed(1)}px,0)`
    raf = requestAnimationFrame(frame)
  }
  let raf = requestAnimationFrame(frame)

  return {
    lenis,
    scrollTo(target, opts) { lenis ? lenis.scrollTo(target, { duration: 1.5, ...opts }) : (typeof target === 'number' ? scrollTo(0, target) : target.scrollIntoView()) },
    stop() { lenis?.stop() },
    start() { lenis?.start() },
    destroy() {
      cancelAnimationFrame(raf); clearTimeout(rz)
      removeEventListener('resize', onResize); removeEventListener('pointermove', onMove)
      ro.disconnect(); io.disconnect(); lenis?.destroy()
      if (hasGL) { shaders.forEach((sh) => gl.deleteShader(sh)); gl.deleteBuffer(buffer); gl.deleteProgram(program) }
    },
  }
}
