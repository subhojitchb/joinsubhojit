// A pixel-art boy doing rooftop parkour: sprints, vaults rooftop props, slides under lines, leaps between
// buildings, climbs up and drops down with a roll. Decorative only. Used for the footer and the opening.
const D = Math.PI / 180
const H = 200, LEG = 9, TOP_MIN = 112, TOP_MAX = 152
const OUT = '#241a24', CAP = { lite: '#d8d5cf', base: '#b9b6b0', dark: '#8d8a84' }
const PALS = [
  { base: '#b4573f', lite: '#cf7556', dark: '#8e3f2f', brick: true }, { base: '#46699e', lite: '#6f92c8', dark: '#33507d' },
  { base: '#cdbd9f', lite: '#e3d6bb', dark: '#a99a7e' }, { base: '#5d6475', lite: '#848ca0', dark: '#444a58' },
  { base: '#8f5b73', lite: '#b27a92', dark: '#6b3f55' },
]
const KEYS = ['lean', 'l1', 'l2', 'u1', 'u2', 'drop']
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

export function target(state, phase, fast = 1) {
  const s = Math.sin(phase * fast), c = Math.cos(phase * fast)
  switch (state) {
    case 'jump': return { lean: 3, l1: 50, l2: 35, u1: 3, u2: 4, drop: 0 }
    case 'leap': return { lean: 8, l1: 62, l2: -55, u1: 2, u2: 2, drop: 0 }
    case 'vault': return { lean: 34, l1: -50, l2: -65, u1: 3, u2: 3, drop: 0 }
    case 'slide': return { lean: -75, l1: 80, l2: 85, u1: 0, u2: 0, drop: 7 }
    case 'idle': return { lean: 0, l1: 0, l2: 0, u1: 0, u2: 0, drop: 0 }
    case 'roll': return { lean: 0, l1: 75, l2: 75, u1: 0, u2: 0, drop: 0 }
    default: return { lean: 4, l1: 38 * s, l2: -38 * s, u1: 3 * Math.max(0, c), u2: 3 * Math.max(0, -c), drop: 0 }
  }
}

export function plan(W, rnd) {
  const bs = [], ev = []
  let x = -80, top = 132
  while (x < W + 220) {
    const w = 190 + Math.floor(rnd() * 110), b = { x, w, top, pal: PALS[Math.floor(rnd() * PALS.length)], seed: Math.floor(rnd() * 1e9), props: [], decor: [] }
    bs.push(b)
    let px = x + 110 + Math.floor(rnd() * 30)
    while (true) {
      const r = rnd(); let o
      if (r < 0.4) o = { type: 'ac', w: 22, h: 14, a: -26, b: 26, arc: 34, state: 'jump' }
      else if (r < 0.62) o = { type: 'crate', w: 16, h: rnd() < 0.5 ? 16 : 22, a: -26, b: 26, state: 'jump' }
      else if (r < 0.84) o = { type: 'wall', w: 36, h: 12, a: -20, b: 20, arc: 34, state: 'vault' }
      else o = { type: 'bar', w: 36, h: 42, a: -34, b: 30, arc: 0, state: 'slide' }
      if (o.type === 'crate') o.arc = o.h + 20
      if (px + o.w + o.b > x + w - 70) break
      const e = { type: o.type, x: px, w: o.w, h: o.h }; b.props.push(e)
      ev.push({ a: px + o.a, b: px + o.w + o.b, y0: top, y1: top, arc: o.arc, state: o.state })
      px += o.w + o.b + 90 + Math.floor(rnd() * 60)
    }
    for (let k = 0; k < 2; k++) { const dx = x + 24 + Math.floor(rnd() * (w - 60)); if (rnd() < 0.7 && !b.props.some(p => dx > p.x - 24 && dx < p.x + p.w + 14)) b.decor.push({ type: ['antenna', 'tower', 'chimney', 'dish', 'vents'][Math.floor(rnd() * 5)], x: dx }) }
    const gap = 46 + Math.floor(rnd() * 34), nt = Math.max(TOP_MIN, Math.min(TOP_MAX, top + Math.round(-24 + rnd() * 52))), dy = nt - top
    const state = dy >= 22 ? 'jump' : dy <= -14 ? 'vault' : 'leap'
    ev.push({ a: x + w - 12, b: x + w + gap + 14, y0: top, y1: nt, arc: dy > 0 ? 22 + gap * 0.2 : 24 + gap * 0.28 - dy + 6, state })
    if (dy >= 22) ev.push({ a: x + w + gap + 14, b: x + w + gap + 58, y0: nt, y1: nt, arc: 0, state: 'roll' })
    x += w + gap; top = nt
  }
  return { bs, ev }
}

function renderScene(c, W, bs, night, rnd) {
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h) }
  c.clearRect(0, 0, W, H)
  if (night) {
    for (let i = 0; i < 25; i++) R(0, i * 8, W, 8, `rgb(${15 + i * 0.9 | 0},${20 + i * 1.1 | 0},${48 + i * 2 | 0})`)
    for (let i = 0; i < 60; i++) R(rnd() * W, rnd() * 70, 1, 1, `rgba(255,255,255,${0.3 + rnd() * 0.6})`)
    for (let y = -14; y <= 14; y++) { const hw = Math.floor(Math.sqrt(196 - y * y)); R(W * 0.8 - hw, 36 + y, hw * 2, 1, '#f4efd8') }
    R(W * 0.8 - 5, 34, 4, 4, '#dcd5b8'); R(W * 0.8 + 3, 42, 3, 3, '#dcd5b8')
  }
  for (let x = -10, k = 0; x < W + 20; k++) { // distant skyline
    const w = 26 + Math.floor(rnd() * 34), h = 46 + Math.floor(rnd() * 70)
    R(x, H - h, w, h, night ? (k % 2 ? '#1c2347' : '#232c58') : 'rgba(36,26,36,0.08)')
    if (night) for (let wy = H - h + 6; wy < H - 6; wy += 9) for (let wx = x + 4; wx < x + w - 5; wx += 8) if (rnd() < 0.18) R(wx, wy, 3, 4, rnd() < 0.7 ? '#ffd36b' : '#3a4678')
    x += w + Math.floor(rnd() * 6)
  }
  for (const b of bs) {
    const { x, w, top, pal } = b, r = rng(b.seed), bot = H
    R(x, top, w, bot - top, OUT); R(x + 1, top + 4, w - 2, bot - top - 4, pal.base)
    R(x + 1, top + 4, 2, bot - top - 4, pal.lite); R(x + w - 3, top + 4, 2, bot - top - 4, pal.dark)
    if (pal.brick) for (let yy = top + 9; yy < bot; yy += 4) { R(x + 3, yy, w - 6, 1, pal.dark); for (let xx = x + 3 + ((yy / 4 | 0) % 2) * 5; xx < x + w - 3; xx += 10) R(xx, yy - 3, 1, 3, pal.dark) }
    R(x + 1, top + 4, w - 2, 3, pal.dark)
    for (let wy = top + 14; wy < bot - 12; wy += 18) for (let wx = x + 9; wx < x + w - 17; wx += 15) {
      R(wx - 1, wy - 1, 10, 12, OUT); const lit = r() < (night ? 0.55 : 0.32)
      R(wx, wy, 8, 10, lit ? '#ffd36b' : '#27304a'); if (lit) { R(wx + 3, wy, 1, 10, '#c99a3a'); R(wx, wy + 4, 8, 1, '#c99a3a') } else { R(wx + 1, wy + 1, 2, 2, '#4a5a86'); R(wx + 3, wy + 3, 1, 1, '#4a5a86') }
      R(wx - 2, wy + 10, 12, 2, CAP.lite); R(wx - 2, wy + 12, 12, 1, pal.dark)
    }
    if (r() < 0.5) { R(x + w - 10, top + 7, 3, bot, pal.dark); R(x + w - 10, top + 7, 1, bot, pal.lite) }
    R(x - 2, top, w + 4, 1, OUT); R(x - 2, top + 1, w + 4, 3, CAP.lite); R(x - 2, top + 4, w + 4, 1, OUT); R(x - 1, top + 3, w + 2, 1, CAP.dark)
    for (const d of b.decor) {
      const dx = d.x
      if (d.type === 'antenna') { R(dx, top - 30, 2, 30, '#3a3340'); R(dx - 5, top - 26, 12, 1, '#3a3340'); R(dx - 4, top - 21, 10, 1, '#3a3340'); R(dx - 3, top - 16, 8, 1, '#3a3340') }
      if (d.type === 'tower') { R(dx, top - 10, 2, 10, OUT); R(dx + 14, top - 10, 2, 10, OUT); R(dx + 2, top - 5, 12, 1, OUT); R(dx - 1, top - 25, 18, 15, OUT); R(dx, top - 24, 16, 13, '#9a6a45'); R(dx, top - 21, 16, 1, '#6d4a33'); R(dx, top - 15, 16, 1, '#6d4a33'); R(dx + 2, top - 28, 12, 3, OUT); R(dx + 4, top - 31, 8, 3, OUT); R(dx + 3, top - 27, 10, 2, '#6d4a33') }
      if (d.type === 'chimney') { R(dx - 1, top - 18, 12, 3, OUT); R(dx, top - 17, 10, 1, CAP.lite); R(dx, top - 16, 10, 16, OUT); R(dx + 1, top - 15, 8, 15, '#a24f3a'); for (let yy = top - 12; yy < top; yy += 4) R(dx + 1, yy, 8, 1, '#7e3b2b') }
      if (d.type === 'dish') { R(dx + 3, top - 8, 2, 8, OUT); R(dx, top - 15, 8, 7, OUT); R(dx + 1, top - 14, 6, 5, '#d8d5cf'); R(dx + 6, top - 16, 2, 3, OUT) }
      if (d.type === 'vents') { R(dx - 1, top - 10, 6, 10, OUT); R(dx, top - 9, 4, 9, CAP.base); R(dx - 2, top - 11, 8, 2, OUT); R(dx + 9, top - 7, 6, 7, OUT); R(dx + 10, top - 6, 4, 6, CAP.base); R(dx + 8, top - 8, 8, 2, OUT) }
    }
    for (const p of b.props) {
      const y = top - p.h
      if (p.type === 'ac') { R(p.x, y, p.w, p.h, OUT); R(p.x + 1, y + 1, p.w - 2, p.h - 2, '#b8bec9'); R(p.x + 1, y + 1, p.w - 2, 2, '#dde2ea'); for (let i = p.x + 3; i < p.x + p.w - 9; i += 3) R(i, y + 5, 1, p.h - 8, '#8c93a1'); R(p.x + p.w - 9, y + 4, 6, 6, OUT); R(p.x + p.w - 8, y + 5, 4, 4, '#4d5566'); R(p.x + p.w - 7, y + 6, 2, 2, '#aeb5c3') }
      if (p.type === 'crate') { R(p.x, y, p.w, p.h, OUT); R(p.x + 1, y + 1, p.w - 2, p.h - 2, '#b9814f'); R(p.x + 1, y + 1, p.w - 2, 1, '#d19a64'); for (let yy = y + 6; yy < top - 2; yy += 6) R(p.x + 1, yy, p.w - 2, 1, '#8f5f36'); for (let i = 2; i < p.w - 2; i++) R(p.x + i, y + 2 + Math.round(i * (p.h - 5) / (p.w - 4)), 1, 1, '#8f5f36') }
      if (p.type === 'wall') { R(p.x, y, p.w, p.h, OUT); R(p.x + 1, y + 1, p.w - 2, p.h - 2, '#b4573f'); for (let yy = y + 4; yy < top - 1; yy += 4) { R(p.x + 1, yy, p.w - 2, 1, '#8e3f2f'); for (let xx = p.x + 3 + ((yy / 4 | 0) % 2) * 5; xx < p.x + p.w - 1; xx += 10) R(xx, yy - 3, 1, 3, '#8e3f2f') } R(p.x - 1, y - 1, p.w + 2, 3, OUT); R(p.x, y, p.w, 1, CAP.lite) }
      if (p.type === 'bar') { R(p.x, y, 3, p.h, OUT); R(p.x + 1, y, 1, p.h, '#8c93a1'); R(p.x + p.w - 3, y, 3, p.h, OUT); R(p.x + p.w - 2, y, 1, p.h, '#8c93a1'); R(p.x, y - 3, p.w, 3, OUT); R(p.x, y - 2, p.w, 1, '#8c93a1'); ['#e8384f', '#f4f1ea', '#46699e', '#ffd36b'].forEach((col, k) => { const cx = p.x + 6 + k * 7; R(cx, y, 6, 8, OUT); R(cx + 1, y, 4, 7, col) }) }
    }
  }
}

let sprites = null
const loadSprites = () => sprites || (sprites = Promise.all(['body', 'legL', 'legR'].map(n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `/boy-${n}.png` }))).then(([body, legL, legR]) => (body && legL && legR ? { body, legL, legR } : null)))

export function startRunner(canvas, { reduce = false, night = false, scale = 1, once = false, auto = false, seconds = 0, onProgress, onDone } = {}) {
  const ctx = canvas.getContext('2d'), sc = document.createElement('canvas'), sctx = sc.getContext('2d')
  let W = 0, bs = [], ev = [], boy, raf = 0, running = false, last = 0, frame = 0, dust = [], dead = false, imgs = null, speed = 150, fast = 1
  const parts = (hx, hy, p) => {
    const leg = (img, rx, ox, ang, up) => { ctx.save(); ctx.translate(hx + rx, hy - Math.round(up)); ctx.rotate(-ang * D); ctx.drawImage(img, ox, -1); ctx.restore() }
    leg(imgs.legR, 5, -5, p.l2, p.u2); leg(imgs.legL, -5, -6, p.l1, p.u1)
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.lean * D); ctx.drawImage(imgs.body, -25, -53); ctx.restore()
  }
  function drawBoy() {
    if (!imgs || !boy) return
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1
    const p = boy.pose, hx = Math.round(boy.x)
    if (boy.roll !== null) { ctx.save(); ctx.translate(hx, Math.round(boy.y - 22)); ctx.rotate(boy.roll * 360 * D); parts(0, 13, p); ctx.restore() }
    else parts(hx, Math.round(boy.y - LEG + p.drop + boy.bob), p)
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.drawImage(sc, 0, 0)
    for (const d of dust) { ctx.globalAlpha = Math.max(0, d.life); ctx.fillStyle = night ? '#9aa3c7' : '#f4f1ea'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2) }
    ctx.globalAlpha = 1; drawBoy()
  }
  const surface = x => { let t = bs[0].top; for (const b of bs) if (b.x <= x) t = b.top; return t }
  function fresh() {
    const seed = Math.floor(Math.random() * 1e9), r = rng(seed); ({ bs, ev } = plan(W, r))
    sc.width = W; sc.height = H; renderScene(sctx, W, bs, night, rng(seed + 1))
    boy = { x: -30, y: bs[0].top, bob: 0, roll: null, pose: target('run', 0) }; dust = []
    speed = seconds ? (W + 60) / seconds : 150; fast = speed > 220 ? 0.55 : 1
  }
  function step(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame++
    boy.x += speed * dt
    const e = ev.find(e => boy.x >= e.a && boy.x <= e.b); let state = 'run'; boy.roll = null
    if (e) { state = e.state; const u = (boy.x - e.a) / (e.b - e.a); boy.y = e.y0 + (e.y1 - e.y0) * u - e.arc * 4 * u * (1 - u); if (state === 'roll') boy.roll = u } else boy.y = surface(boy.x)
    const phase = boy.x * 0.12, tg = target(state, phase, fast), k = 1 - Math.exp(-dt * 16)
    for (const key of KEYS) boy.pose[key] += (tg[key] - boy.pose[key]) * k
    boy.bob = state === 'run' ? -1.5 * Math.abs(Math.sin(phase * fast)) : 0
    if ((state === 'run' || state === 'slide' || state === 'roll') && frame % 5 === 0) dust.push({ x: boy.x - 12, y: boy.y - 2, vx: -22 - Math.random() * 14, vy: -6 - Math.random() * 8, life: 0.7 })
    dust = dust.filter(d => (d.x += d.vx * dt, d.y += d.vy * dt, d.life -= dt * 1.5) > 0)
    onProgress?.(Math.max(0, Math.min(1, (boy.x + 30) / (W + 60))))
    if (boy.x > W + 40) { if (once) { stop(); onDone?.(); return } fresh() }
    draw(); raf = requestAnimationFrame(step)
  }
  const start = () => { if (running || reduce || dead || !imgs) return; running = true; last = performance.now(); raf = requestAnimationFrame(step) }
  const stop = () => { running = false; cancelAnimationFrame(raf) }
  const resize = () => {
    const w = canvas.parentElement.clientWidth; W = Math.ceil(w / scale)
    canvas.width = W; canvas.height = H; canvas.style.height = H * scale + 'px'; fresh()
    if (reduce) boy.x = W * 0.45; draw()
  }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 })
  const ro = new ResizeObserver(() => { if (!once || !running) resize() })
  resize(); ro.observe(canvas.parentElement)
  loadSprites().then(i => { if (dead) return; imgs = i; if (!i) { onDone?.(); return } if (reduce) { draw(); return } if (auto) start(); else io.observe(canvas) })
  return () => { dead = true; stop(); io.disconnect(); ro.disconnect() }
}

function paintParts(ctx, imgs, hx, hy, p) {
  const leg = (img, rx, ox, ang, up) => { ctx.save(); ctx.translate(hx + rx, hy - Math.round(up)); ctx.rotate(-ang * D); ctx.drawImage(img, ox, -1); ctx.restore() }
  leg(imgs.legR, 5, -5, p.l2, p.u2); leg(imgs.legL, -5, -6, p.l1, p.u1)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.lean * D); ctx.drawImage(imgs.body, -25, -53); ctx.restore()
}

// A scroll-driven runner: the boy runs in place while the world (street lamps, skyline, hurdles) scrolls with the page.
// He runs when the page moves, stands still when it stops, and hops each hurdle (the gaps between panels).
export function startTrackRunner(canvas, { getOffset, getGates, scale = 2, reduce = false } = {}) {
  const ctx = canvas.getContext('2d'), root = document.documentElement, TH = 112, GY = 100
  let W = 0, imgs = null, raf = 0, running = false, dead = false, lastOff = 0, lastT = 0, phase = 0, runAmt = 0, fg = '#fff', fr = 0
  const pose = target('idle', 0), sky = []
  { const r = rng(5); for (let i = 0, x = 0; i < 40; i++) { const w = 22 + Math.floor(r() * 30); sky.push({ x, w, h: 20 + Math.floor(r() * 46) }); x += w + Math.floor(r() * 10) } }
  const skyW = sky[sky.length - 1].x + sky[sky.length - 1].w + 10
  const R = (x, y, w, h, al = 1) => { ctx.globalAlpha = al; ctx.fillStyle = fg; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  function draw(off, lift, bob) {
    ctx.clearRect(0, 0, W, TH)
    const so = off * 0.25; for (let rep = -1; rep < Math.ceil(W / skyW) + 1; rep++) for (const b of sky) R(rep * skyW + b.x - (so % skyW), GY - b.h, b.w, b.h, 0.09)
    R(0, GY, W, 2); for (let x = -((off) % 24); x < W; x += 24) R(x, GY + 6, 8, 1, 0.3)
    for (let x = -(off % 150) + 60; x < W; x += 150) { R(x, GY - 34, 2, 34); R(x - 3, GY - 38, 10, 4); R(x - 1, GY - 34, 6, 1, 0.5) } // street lamps
    for (const g of getGates()) { const sx = g / scale - off; if (sx > -20 && sx < W + 20) { R(sx, GY - 16, 2, 16); R(sx + 12, GY - 16, 2, 16); R(sx, GY - 17, 14, 2) } }
    ctx.globalAlpha = 1
    if (imgs) { ctx.imageSmoothingEnabled = false; paintParts(ctx, imgs, Math.round(W * 0.16), Math.round(GY - LEG + pose.drop - lift + bob), pose) }
  }
  function frame(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; fr++
    if (fr % 30 === 0) fg = getComputedStyle(root).getPropertyValue('--fg').trim() || '#fff'
    const off = getOffset() / scale, d = off - lastOff; lastOff = off
    runAmt += (Math.min(1, Math.abs(d) / dt / 45) - runAmt) * (1 - Math.exp(-dt * 9)); phase += Math.abs(d) * 0.13
    const bx = Math.round(W * 0.16); let state = null, lift = 0
    for (const g of getGates()) { const dd = g / scale - off - bx; if (dd >= -40 && dd <= 26) { const u = (26 - dd) / 66; state = 'jump'; lift = 24 * 4 * u * (1 - u) } }
    if (state && runAmt < 0.25) { state = null; lift = 0 } else lift *= Math.min(1, runAmt * 2) // stopped scrolling: stand, don't hang mid-air
    const run = target('run', phase), idle = target('idle', 0), tg = state ? target('jump', 0) : Object.fromEntries(KEYS.map(k => [k, idle[k] + (run[k] - idle[k]) * runAmt])), k = 1 - Math.exp(-dt * 14)
    for (const key of KEYS) pose[key] += (tg[key] - pose[key]) * k
    draw(off, lift, state ? 0 : -1.5 * Math.abs(Math.sin(phase)) * runAmt); raf = requestAnimationFrame(frame)
  }
  const start = () => { if (running || reduce || dead) return; running = true; lastT = performance.now(); lastOff = getOffset() / scale; raf = requestAnimationFrame(frame) }
  const stop = () => { running = false; cancelAnimationFrame(raf) }
  const resize = () => { const w = canvas.parentElement.clientWidth; W = Math.ceil(w / scale); canvas.width = W; canvas.height = TH; canvas.style.height = TH * scale + 'px'; fg = getComputedStyle(root).getPropertyValue('--fg').trim() || '#fff'; draw(getOffset() / scale, 0, 0) }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 }), ro = new ResizeObserver(resize)
  resize(); ro.observe(canvas.parentElement)
  loadSprites().then(i => { if (dead) return; imgs = i; draw(getOffset() / scale, 0, 0); if (!reduce) io.observe(canvas) })
  return () => { dead = true; stop(); io.disconnect(); ro.disconnect() }
}
