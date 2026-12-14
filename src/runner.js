// The Curiosity-style pixel boy runs parkour forever across the footer. Decorative: not interactive.
// SCALE = css pixels per sprite pixel (1 = Chrome-dino size; 2 = double).
export const SCALE = 1
const D = Math.PI / 180
const GROUND = 108, H = 124, LEG = 9, SPEED = 150
const KEYS = ['lean', 'l1', 'l2', 'u1', 'u2', 'drop']

export function target(state, phase) {
  const s = Math.sin(phase), c = Math.cos(phase)
  switch (state) {
    case 'jump': return { lean: 3, l1: 50, l2: 35, u1: 3, u2: 4, drop: 0 }
    case 'leap': return { lean: 8, l1: 62, l2: -55, u1: 2, u2: 2, drop: 0 }
    case 'vault': return { lean: 34, l1: -50, l2: -65, u1: 3, u2: 3, drop: 0 }
    case 'slide': return { lean: -75, l1: 80, l2: 85, u1: 0, u2: 0, drop: 7 }
    default: return { lean: 4, l1: 38 * s, l2: -38 * s, u1: 3 * Math.max(0, c), u2: 3 * Math.max(0, -c), drop: 0 }
  }
}

export function plan(W, rnd = Math.random) {
  const obs = [], types = ['box', 'rail', 'bar', 'gap', 'box', 'rail']
  let x = 220
  while (x < W - 120) {
    const type = types[Math.floor(rnd() * types.length)], o = { type, x }
    if (type === 'box') { o.w = 14; o.h = rnd() < 0.4 ? 22 : 16; o.a = x - 26; o.b = x + o.w + 26; o.arc = o.h + 20; o.state = 'jump' }
    else if (type === 'rail') { o.w = 40; o.h = 12; o.a = x - 20; o.b = x + o.w + 20; o.arc = 34; o.state = 'vault' }
    else if (type === 'bar') { o.w = 36; o.h = 42; o.a = x - 34; o.b = x + o.w + 30; o.arc = 0; o.state = 'slide' }
    else { o.w = 34 + Math.floor(rnd() * 8); o.a = x - 22; o.b = x + o.w + 22; o.arc = 30; o.state = 'leap' }
    obs.push(o); x += o.w + 200 + Math.floor(rnd() * 150)
  }
  return obs
}

export function startRunner(canvas, { reduce = false } = {}) {
  const ctx = canvas.getContext('2d'), root = document.documentElement
  const imgs = {}; let loaded = 0
  let W = 0, obs = [], boy, raf = 0, running = false, last = 0, frame = 0, fg = '#222', dust = [], dead = false
  const colors = () => { fg = getComputedStyle(root).getPropertyValue('--fg').trim() || '#222' }
  const rect = (x, y, w, h, al = 1) => { ctx.globalAlpha = al; ctx.fillStyle = fg; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  const fresh = () => { obs = plan(W); boy = { x: -30, lift: 0, bob: 0, pose: target('run', 0) } }
  const gapAt = x => obs.some(o => o.type === 'gap' && x >= o.x && x < o.x + o.w)

  function drawBoy() {
    if (loaded < 3 || !boy) return
    const p = boy.pose, hx = Math.round(boy.x), hy = Math.round(GROUND - LEG + p.drop - boy.lift + boy.bob)
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1
    const leg = (img, rx, ox, ang, up) => { ctx.save(); ctx.translate(hx + rx, hy - Math.round(up)); ctx.rotate(-ang * D); ctx.drawImage(img, ox, -1); ctx.restore() }
    leg(imgs.legR, 5, -5, p.l2, p.u2); leg(imgs.legL, -5, -6, p.l1, p.u1)
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.lean * D); ctx.drawImage(imgs.body, -25, -53); ctx.restore()
  }
  function draw() {
    ctx.clearRect(0, 0, W, H)
    for (let x = 0; x < W; x++) if (!gapAt(x)) rect(x, GROUND, 1, 2)
    for (let x = 6; x < W; x += 11 + (x * 7 % 9)) if (!gapAt(x)) rect(x, GROUND + 5 + (x % 4) * 2, 2, 1, 0.35)
    for (const o of obs) {
      if (o.type === 'box') { rect(o.x, GROUND - o.h, o.w, 2); rect(o.x, GROUND - 2, o.w, 2); rect(o.x, GROUND - o.h, 2, o.h); rect(o.x + o.w - 2, GROUND - o.h, 2, o.h); for (let i = 2; i < o.w - 2; i++) rect(o.x + i, GROUND - o.h + 2 + Math.round(i * (o.h - 6) / (o.w - 4)), 1, 2, 0.4) }
      if (o.type === 'rail') { rect(o.x, GROUND - o.h, o.w, 3); rect(o.x + 3, GROUND - o.h, 2, o.h); rect(o.x + o.w - 5, GROUND - o.h, 2, o.h) }
      if (o.type === 'bar') { rect(o.x, GROUND - o.h - 3, o.w, 3); rect(o.x, GROUND - o.h, 3, o.h); rect(o.x + o.w - 3, GROUND - o.h, 3, o.h) }
      if (o.type === 'gap') { rect(o.x, GROUND, 2, 16); rect(o.x + o.w - 2, GROUND, 2, 16); rect(o.x, GROUND + 16, o.w, 2) }
    }
    for (const d of dust) rect(d.x, d.y, 2, 2, Math.max(0, d.life))
    drawBoy(); ctx.globalAlpha = 1
  }
  function step(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame++
    if (frame % 30 === 0) colors()
    boy.x += SPEED * dt
    const o = obs.find(o => boy.x >= o.a && boy.x <= o.b); let lift = 0, state = 'run'
    if (o) { state = o.state; const u = (boy.x - o.a) / (o.b - o.a); lift = o.arc * 4 * u * (1 - u) }
    const phase = boy.x * 0.12, tg = target(state, phase), k = 1 - Math.exp(-dt * 16)
    for (const key of KEYS) boy.pose[key] += (tg[key] - boy.pose[key]) * k
    boy.lift = lift; boy.bob = state === 'run' ? -1.5 * Math.abs(Math.sin(phase)) : 0
    if ((state === 'run' || state === 'slide') && frame % 5 === 0) dust.push({ x: boy.x - 12, y: GROUND - 2, vx: -22 - Math.random() * 14, vy: -6 - Math.random() * 8, life: 0.7 })
    dust = dust.filter(d => (d.x += d.vx * dt, d.y += d.vy * dt, d.life -= dt * 1.5) > 0)
    if (boy.x > W + 50) { fresh(); dust = [] }
    draw(); raf = requestAnimationFrame(step)
  }
  const start = () => { if (running || reduce || dead) return; running = true; last = performance.now(); raf = requestAnimationFrame(step) }
  const stop = () => { running = false; cancelAnimationFrame(raf) }
  const resize = () => {
    const w = canvas.parentElement.clientWidth; W = Math.ceil(w / SCALE)
    canvas.width = W; canvas.height = H; canvas.style.height = H * SCALE + 'px'; fresh(); colors()
    if (reduce) boy.x = W * 0.5; draw()
  }
  for (const [k, f] of [['body', 'boy-body'], ['legL', 'boy-legL'], ['legR', 'boy-legR']]) { const im = new Image(); im.onload = () => { loaded++; draw() }; im.src = `/${f}.png`; imgs[k] = im }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 })
  const ro = new ResizeObserver(resize)
  resize(); if (!reduce) io.observe(canvas); ro.observe(canvas.parentElement)
  return () => { dead = true; stop(); io.disconnect(); ro.disconnect() }
}
