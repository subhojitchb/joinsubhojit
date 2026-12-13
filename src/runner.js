// A pixel-art boy who runs parkour forever across the footer. Decorative: not interactive.
const D = Math.PI / 180
export const GROUND = 40, H = 48, LEG = 5.5, ARM = 4, TORSO = 6
const KEYS = ['lean', 't1', 's1', 't2', 's2', 'a1', 'b1', 'a2', 'b2', 'drop']

export function target(state, phase) {
  const s = Math.sin(phase), c = Math.cos(phase)
  switch (state) {
    case 'jump': return { lean: 8, t1: 80, s1: 15, t2: 50, s2: -20, a1: 115, b1: 95, a2: -60, b2: -35, drop: 0 }
    case 'leap': return { lean: 12, t1: 80, s1: 70, t2: -50, s2: -65, a1: 140, b1: 120, a2: -120, b2: -100, drop: 0 }
    case 'vault': return { lean: 50, t1: -55, s1: -80, t2: -35, s2: -75, a1: 35, b1: 15, a2: 25, b2: 5, drop: 0 }
    case 'slide': return { lean: -68, t1: 85, s1: 88, t2: 78, s2: 82, a1: -50, b1: -60, a2: -40, b2: -55, drop: 7.5 }
    default: return { lean: 14, t1: 50 * s, s1: 50 * s - (10 + 65 * Math.max(0, c)), t2: -50 * s, s2: -50 * s - (10 + 65 * Math.max(0, -c)), a1: -45 * s, b1: -45 * s + 85, a2: 45 * s, b2: 45 * s + 85, drop: 0 }
  }
}
const lim = (x, y, a, l) => [x + Math.sin(a * D) * l, y + Math.cos(a * D) * l]

// put(x, y, kind, alpha): kind 'fg' | 'ac' | 'clear'
export function drawBoy(put, st) {
  const p = st.pose, hx = st.x, hy = GROUND - 2 * LEG + 0.5 + p.drop - st.lift + st.bob
  const seg = (x0, y0, x1, y1, t, kind, al) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) put(Math.floor(x - t / 2 + 0.5) + a, Math.floor(y - t / 2 + 0.5) + b, kind, al) }
  }
  const lean = p.lean * D, ux = Math.sin(lean), uy = -Math.cos(lean)
  const sx = hx + ux * TORSO, sy = hy + uy * TORSO
  const leg = (t, s, al) => { const [kx, ky] = lim(hx, hy, t, LEG), [fx, fy] = lim(kx, ky, s, LEG); seg(hx, hy, kx, ky, 2, 'fg', al); seg(kx, ky, fx, fy, 2, 'fg', al); put(Math.round(fx) + 1, Math.round(fy), 'fg', al) }
  const arm = (a, b, al) => { const [ex, ey] = lim(sx, sy, a, ARM), [wx, wy] = lim(ex, ey, b, ARM); seg(sx, sy, ex, ey, 2, 'fg', al); seg(ex, ey, wx, wy, 2, 'fg', al) }
  leg(p.t2, p.s2, 0.5); arm(p.a2, p.b2, 0.5)
  seg(hx, hy, sx, sy, 3, 'ac', 1)
  const cx = sx + ux * 3.4 + 0.8, cy = sy + uy * 3.4
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) put(Math.round(cx) + a, Math.round(cy) + b, 'fg', 1)
  put(Math.round(cx) + 2, Math.round(cy), 'clear', 1)
  for (let i = 1; i <= 4; i++) put(Math.round(sx - i - 1 + 0), Math.round(sy - 1 + Math.sin(st.t * 14 + i) * 1.2), 'ac', 1) // scarf
  leg(p.t1, p.s1, 1); arm(p.a1, p.b1, 1)
}

export function plan(W, rnd = Math.random) {
  const obs = [], types = ['box', 'rail', 'bar', 'gap', 'box', 'rail']
  let x = 50
  while (x < W - 60) {
    const type = types[Math.floor(rnd() * types.length)], o = { type, x }
    if (type === 'box') { o.w = 8; o.h = rnd() < 0.4 ? 12 : 9; o.a = x - 11; o.b = x + 8 + 11; o.arc = o.h + 8; o.state = 'jump' }
    else if (type === 'rail') { o.w = 16; o.h = 6; o.a = x - 7; o.b = x + 16 + 7; o.arc = 13; o.state = 'vault' }
    else if (type === 'bar') { o.w = 14; o.h = 12; o.a = x - 16; o.b = x + 14 + 12; o.arc = 0; o.state = 'slide' }
    else { o.w = 14 + Math.floor(rnd() * 4); o.a = x - 7; o.b = x + o.w + 7; o.arc = 11; o.state = 'leap' }
    obs.push(o); x += o.w + 56 + Math.floor(rnd() * 34)
  }
  return obs
}

export function startRunner(canvas, { reduce = false } = {}) {
  const ctx = canvas.getContext('2d'), root = document.documentElement
  let W = 0, S = 4, obs = [], boy, raf = 0, running = false, last = 0, frame = 0, col = { fg: '#222', ac: '#a33' }, dust = []
  const colors = () => { const cs = getComputedStyle(root); col = { fg: cs.getPropertyValue('--fg').trim() || '#222', ac: cs.getPropertyValue('--ac').trim() || '#a33' } }
  const put = (x, y, kind, al = 1) => { if (kind === 'clear') { ctx.clearRect(x, y, 1, 1); return } ctx.globalAlpha = al; ctx.fillStyle = col[kind]; ctx.fillRect(x, y, 1, 1) }
  const fresh = () => { obs = plan(W); boy = { x: -14, t: 0, lift: 0, bob: 0, pose: target('run', 0), state: 'run' } }
  const resize = () => {
    const w = canvas.parentElement.clientWidth; S = w > 1000 ? 5 : w > 600 ? 4 : 3
    W = Math.ceil(w / S); canvas.width = W; canvas.height = H; canvas.style.height = H * S + 'px'; fresh(); colors(); draw(0)
  }
  const gapAt = x => obs.find(o => o.type === 'gap' && x >= o.x && x < o.x + o.w)
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1
    for (let x = 0; x < W; x++) if (!gapAt(x)) put(x, GROUND + 1, 'fg', 1)
    for (let x = 3; x < W; x += 7 + (x * 7 % 5)) if (!gapAt(x)) put(x, GROUND + 3 + (x % 3), 'fg', 0.35)
    for (const o of obs) {
      if (o.type === 'box') { for (let i = 0; i < o.w; i++) { put(o.x + i, GROUND - o.h + 1, 'fg'); put(o.x + i, GROUND, 'fg') } for (let j = 0; j < o.h; j++) { put(o.x, GROUND - j, 'fg'); put(o.x + o.w - 1, GROUND - j, 'fg') } for (let i = 1; i < o.w - 1; i++) put(o.x + i, GROUND - o.h + 1 + Math.round(i * (o.h - 2) / (o.w - 2)), 'fg', 0.45) }
      if (o.type === 'rail') { for (let i = 0; i < o.w; i++) { put(o.x + i, GROUND - o.h, 'fg'); put(o.x + i, GROUND - o.h + 1, 'fg') } for (let j = 0; j < o.h; j++) { put(o.x + 1, GROUND - j, 'fg'); put(o.x + o.w - 2, GROUND - j, 'fg') } }
      if (o.type === 'bar') { for (let i = 0; i < o.w; i++) { put(o.x + i, GROUND - o.h, 'fg'); put(o.x + i, GROUND - o.h - 1, 'fg') } for (let j = 0; j < o.h; j++) { put(o.x, GROUND - j, 'fg'); put(o.x + o.w - 1, GROUND - j, 'fg') } }
      if (o.type === 'gap') for (let j = 1; j <= 7; j++) { put(o.x, GROUND + 1 + j, 'fg'); put(o.x + o.w - 1, GROUND + 1 + j, 'fg') }
    }
    for (const d of dust) put(Math.round(d.x), Math.round(d.y), 'fg', Math.max(0, d.life))
    drawBoy(put, boy); ctx.globalAlpha = 1
  }
  function step(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame++
    if (frame % 30 === 0) colors()
    boy.x += 42 * dt; boy.t += dt
    let o = obs.find(o => boy.x >= o.a && boy.x <= o.b), lift = 0, state = 'run'
    if (o) { state = o.state; const u = (boy.x - o.a) / (o.b - o.a); lift = o.arc * 4 * u * (1 - u) }
    const phase = boy.x * 0.34, tg = target(state, phase), k = 1 - Math.exp(-dt * 16)
    for (const key of KEYS) boy.pose[key] += (tg[key] - boy.pose[key]) * k
    boy.lift = lift; boy.bob = state === 'run' ? -1.4 * Math.abs(Math.sin(phase)) : 0
    if (state === 'run' && frame % 6 === 0) dust.push({ x: boy.x - 4, y: GROUND, vx: -5 - Math.random() * 4, vy: -2 - Math.random() * 2, life: 0.7 })
    dust = dust.filter(d => (d.x += d.vx * dt, d.y += d.vy * dt, d.life -= dt * 1.6) > 0)
    if (boy.x > W + 14) { fresh(); dust = [] }
    draw(); raf = requestAnimationFrame(step)
  }
  const start = () => { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(step) }
  const stop = () => { running = false; cancelAnimationFrame(raf) }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 })
  const ro = new ResizeObserver(resize)
  resize(); if (reduce) { boy.x = W * 0.5; draw() } else io.observe(canvas); ro.observe(canvas.parentElement)
  return () => { stop(); io.disconnect(); ro.disconnect() }
}
