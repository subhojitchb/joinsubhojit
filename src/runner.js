// A pixel-art boy doing rooftop parkour: sprints, vaults rooftop props, slides under lines, leaps between
// buildings, climbs up and drops down with a roll. Decorative only. Used for the footer and the opening.
const D = Math.PI / 180
const H = 200, LEG = 13, TOP_MIN = 112, TOP_MAX = 152, TEX = ['netherrack', 'nether_brick', 'obsidian', 'end_stone', 'purpur', 'glowstone', 'lava', 'soul_sand', 'chest', 'tnt_side', 'portal']
const SPR = { bx: -20, by: -52, legL: { rx: -5, ox: -8, oy: -2 }, legR: { rx: 4, ox: -5, oy: -2 }, roll: 14 }
const KEYS = ['lean', 'l1', 'l2', 'u1', 'u2', 'drop']
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

export function target(state, phase, fast = 1) {
  const s = Math.sin(phase * fast), c = Math.cos(phase * fast)
  switch (state) {
    case 'jump': return { lean: 3, l1: 50, l2: 35, u1: 3, u2: 4, drop: 0 }
    case 'leap': return { lean: 8, l1: 62, l2: -55, u1: 2, u2: 2, drop: 0 }
    case 'vault': return { lean: 34, l1: -50, l2: -65, u1: 3, u2: 3, drop: 0 }
    case 'slide': return { lean: -75, l1: 80, l2: 85, u1: 0, u2: 0, drop: LEG - 2 }
    case 'idle': return { lean: 0, l1: 0, l2: 0, u1: 0, u2: 0, drop: 0 }
    case 'roll': return { lean: 0, l1: 75, l2: 75, u1: 0, u2: 0, drop: 0 }
    default: return { lean: 4, l1: 38 * s, l2: -38 * s, u1: 3 * Math.max(0, c), u2: 3 * Math.max(0, -c), drop: 0 }
  }
}

export function plan(W, rnd) {
  const bs = [], ev = []
  let x = -96, top = 136
  while (x < W + 240) {
    const w = 24 * (8 + Math.floor(rnd() * 5)), b = { x, w, top, seed: Math.floor(rnd() * 1e9), props: [], decor: [], fall: rnd() < 0.4 }
    bs.push(b)
    let px = x + 120 + 24 * Math.floor(rnd() * 2)
    while (true) {
      const r = rnd(); let o
      if (r < 0.34) o = { type: 'tnt', w: 24, h: 24, a: -26, b: 26, arc: 44, state: 'jump' }
      else if (r < 0.6) o = { type: 'chest', w: 24, h: 24, a: -26, b: 26, arc: 44, state: 'jump' }
      else if (r < 0.84) o = { type: 'fence', w: 48, h: 18, a: -20, b: 20, arc: 32, state: 'vault' }
      else o = { type: 'arch', w: 60, h: 44, a: -34, b: 30, arc: 0, state: 'slide' }
      if (px + o.w + o.b > x + w - 70) break
      b.props.push({ type: o.type, x: px, w: o.w, h: o.h })
      ev.push({ a: px + o.a, b: px + o.w + o.b, y0: top, y1: top, arc: o.arc, state: o.state })
      px += o.w + o.b + 90 + 24 * Math.floor(rnd() * 3)
    }
    for (let k = 0; k < 2; k++) { const dx = x + 24 + 24 * Math.floor(rnd() * (w / 24 - 3)); if (rnd() < 0.7 && !b.props.some(p => dx > p.x - 36 && dx < p.x + p.w + 20)) b.decor.push({ type: Math.floor(rnd() * 3), x: dx }) }
    const gap = 24 * (2 + Math.floor(rnd() * 2)), lo = Math.max(TOP_MIN, top - 24), hi = Math.min(TOP_MAX, top + 40)
    const nt = lo + 8 * Math.floor(rnd() * ((hi - lo) / 8 + 1)), dy = nt - top
    const state = dy >= 22 ? 'jump' : dy <= -14 ? 'vault' : 'leap'
    ev.push({ a: x + w - 12, b: x + w + gap + 14, y0: top, y1: nt, arc: dy > 0 ? 22 + gap * 0.2 : 24 + gap * 0.25 - dy, state })
    if (dy >= 22) ev.push({ a: x + w + gap + 14, b: x + w + gap + 58, y0: nt, y1: nt, arc: 0, state: 'roll' })
    x += w + gap; top = nt
  }
  return { bs, ev }
}

function tile(c, im, x, y, w, h, shade = 0) {
  if (w <= 0 || h <= 0) return
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip()
  if (im) { c.translate(x, y); c.scale(2, 2); c.imageSmoothingEnabled = false; c.fillStyle = c.createPattern(im, 'repeat'); c.fillRect(0, 0, Math.ceil(w / 2), Math.ceil(h / 2)) } else { c.fillStyle = '#444'; c.fillRect(x, y, w, h) }
  c.restore()
  if (shade) { c.fillStyle = `rgba(0,0,0,${shade})`; c.fillRect(x, y, w, h) }
}

// Minecraft worlds: the Nether (fortress towers over lava) and the End (floating end-stone islands over the void)
function renderScene(c, W, bs, world, rnd, tex) {
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h) }, nether = world === 'nether'
  c.clearRect(0, 0, W, H)
  for (let i = 0; i < 25; i++) { const t = i / 24; R(0, i * 8, W, 8, nether ? `rgb(${36 + t * 70 | 0},${8 + t * 14 | 0},${8 + t * 6 | 0})` : `rgb(${27 - t * 20 | 0},${16 - t * 11 | 0},${46 - t * 30 | 0})`) }
  if (nether) {
    for (let x = 0; x < W; x += 24) { const h = 24 * Math.floor(rnd() * 5); if (h) R(x, 0, 24, h, '#190505'); if (rnd() < 0.5) R(x, h, 24, 8, '#190505') }
    const gx = W * 0.62; R(gx, 40, 72, 72, 'rgba(233,233,233,.5)'); R(gx, 40, 72, 6, 'rgba(255,255,255,.35)'); R(gx + 12, 70, 14, 4, 'rgba(70,70,70,.6)'); R(gx + 46, 70, 14, 4, 'rgba(70,70,70,.6)'); R(gx + 28, 88, 16, 5, 'rgba(70,70,70,.6)')
    for (let k = 0; k < 5; k++) R(gx + 4 + k * 14, 112, 8, 14 + (k % 3) * 8, 'rgba(220,220,220,.45)')
    for (let i = 0; i < 40; i++) R(rnd() * W, rnd() * H, 2, 2, `rgba(255,${120 + rnd() * 80 | 0},40,${0.25 + rnd() * 0.5})`)
    tile(c, tex.lava, 0, H - 24, W, 24); for (let i = 0; i < 9; i++) R(0, H - 24 - (i + 1) * 4, W, 4, `rgba(255,110,20,${0.24 - i * 0.026})`)
  } else {
    for (let i = 0; i < 90; i++) R(rnd() * W, rnd() * 140, i % 7 ? 1 : 2, i % 7 ? 1 : 2, `rgba(${200 + rnd() * 55 | 0},${190 + rnd() * 50 | 0},255,${0.3 + rnd() * 0.7})`)
    for (let k = 0; k < Math.ceil(W / 260); k++) { const ix = rnd() * W, iy = 50 + rnd() * 90, iw = 72 + rnd() * 100; for (let row = 0; row < 4; row++) R(ix + row * 12, iy + row * 8, iw - row * 24, 8, 'rgba(222,218,160,.10)') }
    for (let i = 0; i < 10; i++) R(0, H - 70 + i * 7, W, 7, `rgba(150,60,255,${0.015 * (i + 1)})`)
  }
  for (const b of bs) {
    const { x, w, top } = b, r = rng(b.seed)
    if (nether) {
      tile(c, tex.netherrack, x, top + 24, w, H - top - 24); tile(c, tex.nether_brick, x, top, w, 24)
      for (let k = 0; k < 2; k++) tile(c, tex.glowstone, x + 24 * Math.floor(r() * (w / 24)), top + 24 * (1 + Math.floor(r() * 2)), 24, 24)
      for (let i = 0; i < 6; i++) R(x, H - 36 + i * 6, w, 6, `rgba(0,0,0,${0.06 * (i + 1)})`)
      if (b.fall) tile(c, tex.lava, x + w - 8, top + 24, 8, H - top - 24)
      R(x, top, w, 2, 'rgba(255,255,255,.14)'); R(x, top + 24, w, 4, 'rgba(0,0,0,.25)')
    } else {
      tile(c, tex.end_stone, x, top, w, 24); for (let k = 1; k <= 3; k++) if (w - 48 * k > 0) tile(c, tex.end_stone, x + 24 * k, top + 24 * k, w - 48 * k, 24, 0.1 * k)
      R(x, top, w, 2, 'rgba(255,255,255,.35)')
    }
    for (const d of b.decor) {
      const dx = d.x
      if (nether) {
        if (d.type === 0) { R(dx + 2, top - 14, 6, 14, '#ff8c1a'); R(dx + 8, top - 24, 6, 24, '#ffd24a'); R(dx + 14, top - 12, 6, 12, '#ff8c1a'); R(dx + 6, top - 10, 10, 10, '#ffd24a') }
        if (d.type === 1) { R(dx + 8, top - 6, 8, 6, '#e8d5b0'); R(dx + 2, top - 16, 20, 10, '#c0392b'); R(dx + 6, top - 12, 4, 4, '#f4c9c0') }
        if (d.type === 2) { tile(c, tex.soul_sand, dx, top - 24, 24, 24); R(dx + 8, top - 42, 8, 16, '#5fd9ff'); R(dx + 10, top - 36, 4, 8, '#d8f6ff') }
      } else {
        if (d.type === 0) { tile(c, tex.obsidian, dx, top - 110, 24, 110); R(dx + 4, top - 140, 16, 16, '#ff6bd6'); R(dx + 8, top - 136, 8, 8, '#ffffff'); R(dx - 2, top - 112, 28, 4, '#241a47') }
        if (d.type === 1) { R(dx + 10, top - 28, 4, 28, '#f1f1f1'); R(dx + 8, top - 34, 8, 8, '#e8d6ff') }
        if (d.type === 2) { R(dx + 8, top - 34, 6, 34, '#8a5aa8'); R(dx + 3, top - 44, 16, 12, '#b57bd0'); R(dx + 14, top - 22, 8, 6, '#8a5aa8') }
      }
    }
    for (const p of b.props) {
      const y = top - p.h
      if (p.type === 'tnt') tile(c, tex.tnt_side, p.x, y, 24, 24)
      if (p.type === 'chest') tile(c, tex.chest, p.x, y, 24, 24)
      if (p.type === 'fence') { const t = nether ? tex.nether_brick : tex.purpur; tile(c, t, p.x + 4, y, 8, p.h); tile(c, t, p.x + p.w - 12, y, 8, p.h); tile(c, t, p.x, y + 3, p.w, 4); tile(c, t, p.x, y + 10, p.w, 4) }
      if (p.type === 'arch') { const y0 = y - 18; tile(c, tex.obsidian, p.x, y0, 18, p.h + 18); tile(c, tex.obsidian, p.x + p.w - 18, y0, 18, p.h + 18); tile(c, tex.obsidian, p.x, y0, p.w, 18); if (nether) { c.globalAlpha = 0.5; tile(c, tex.portal, p.x + 18, y0 + 18, p.w - 36, p.h); c.globalAlpha = 1 } }
    }
  }
}

let sprites = null
const loadSprites = () => sprites || (sprites = Promise.all(['body', 'legL', 'legR'].map(n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `/boy-${n}.png` }))).then(([body, legL, legR]) => (body && legL && legR ? { body, legL, legR } : null)))

const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src })
let assets = null
const loadAssets = () => assets || (assets = Promise.all([loadSprites(), ...TEX.map(n => loadImg(`/tex/${n}.png`))]).then(([sp, ...ims]) => ({ sp, tex: Object.fromEntries(TEX.map((n, i) => [n, ims[i]])) })))

export function startRunner(canvas, { reduce = false, world = 'end', scale = 1, once = false, auto = false, seconds = 0, onProgress, onDone } = {}) {
  const ctx = canvas.getContext('2d'), sc = document.createElement('canvas'), sctx = sc.getContext('2d')
  let W = 0, bs = [], ev = [], boy, raf = 0, running = false, last = 0, frame = 0, dust = [], dead = false, imgs = null, tex = {}, seed = 1, clock = 0, speed = 150, fast = 1
  const parts = (hx, hy, p) => {
    const leg = (img, g, ang, up) => { ctx.save(); ctx.translate(hx - g.rx, hy - Math.round(up)); ctx.rotate(-ang * D); ctx.scale(-1, 1); ctx.drawImage(img, -(g.ox + img.width), g.oy); ctx.restore() } // the art faces left, so it is mirrored to run right
    leg(imgs.legR, SPR.legR, p.l2, p.u2); leg(imgs.legL, SPR.legL, p.l1, p.u1)
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.lean * D); ctx.scale(-1, 1); ctx.drawImage(imgs.body, -(SPR.bx + imgs.body.width), SPR.by); ctx.restore()
  }
  function drawBoy() {
    if (!imgs || !boy) return
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1
    const p = boy.pose, hx = Math.round(boy.x)
    if (boy.roll !== null) { ctx.save(); ctx.translate(hx, Math.round(boy.y - LEG - SPR.roll)); ctx.rotate(boy.roll * 360 * D); parts(0, SPR.roll, p); ctx.restore() }
    else parts(hx, Math.round(boy.y - LEG + p.drop + boy.bob), p)
  }
  function dragon() {
    const x = ((clock * 36) % (W + 360)) - 180, y = 34 + Math.sin(clock * 0.9) * 10, f = Math.floor(clock * 3) % 2
    const R = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h) }
    ctx.globalAlpha = 0.9; R(0, 6, 72, 14, '#150d1f'); R(72, 4, 22, 16, '#1d1230'); R(88, 8, 6, 4, '#ff3df0'); R(94, 12, 10, 6, '#150d1f'); R(-30, 10, 30, 6, '#150d1f'); R(-52, 12, 22, 4, '#150d1f')
    R(18, f ? -30 : -10, 46, 8, '#1d1230'); R(26, f ? -40 : -20, 30, 6, '#1d1230'); ctx.globalAlpha = 1
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.drawImage(sc, 0, 0)
    if (world === 'end') dragon()
    for (const d of dust) { ctx.globalAlpha = Math.max(0, d.life); ctx.fillStyle = world === 'nether' ? '#ffb27a' : '#d8c8ff'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2) }
    ctx.globalAlpha = 1; drawBoy()
  }
  const paint = () => { sc.width = W; sc.height = H; renderScene(sctx, W, bs, world, rng(seed + 1), tex) }
  const surface = x => { let t = bs[0].top; for (const b of bs) if (b.x <= x) t = b.top; return t }
  function fresh() {
    seed = Math.floor(Math.random() * 1e9); ({ bs, ev } = plan(W, rng(seed))); paint()
    boy = { x: -30, y: bs[0].top, bob: 0, roll: null, pose: target('run', 0) }; dust = []
    speed = seconds ? (W + 60) / seconds : 150; fast = speed > 220 ? 0.55 : 1
  }
  function step(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame++; clock += dt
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
  loadAssets().then(a => { if (dead) return; imgs = a.sp; tex = a.tex; paint(); draw(); if (!imgs) { onDone?.(); return } if (reduce) return; if (auto) start(); else io.observe(canvas) })
  return () => { dead = true; stop(); io.disconnect(); ro.disconnect() }
}

function paintParts(ctx, imgs, hx, hy, p) {
  const leg = (img, g, ang, up) => { ctx.save(); ctx.translate(hx - g.rx, hy - Math.round(up)); ctx.rotate(-ang * D); ctx.scale(-1, 1); ctx.drawImage(img, -(g.ox + img.width), g.oy); ctx.restore() } // the art faces left, so it is mirrored to run right
  leg(imgs.legR, SPR.legR, p.l2, p.u2); leg(imgs.legL, SPR.legL, p.l1, p.u1)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.lean * D); ctx.scale(-1, 1); ctx.drawImage(imgs.body, -(SPR.bx + imgs.body.width), SPR.by); ctx.restore()
}

// A scroll-driven runner: the boy runs in place while the world (street lamps, skyline, hurdles) scrolls with the page.
// He runs when the page moves, stands still when it stops, and hops each hurdle (the gaps between panels).
export function startTrackRunner(canvas, { getOffset, getGates, scale = 2, reduce = false } = {}) {
  const ctx = canvas.getContext('2d'), root = document.documentElement, TH = 112, GY = 100
  let W = 0, imgs = null, raf = 0, running = false, dead = false, lastOff = 0, lastT = 0, phase = 0, runAmt = 0, fg = '#fff', ac = '#ffd36b', fr = 0
  const pose = target('idle', 0), sky = []
  { const r = rng(5); for (let i = 0, x = 0; i < 40; i++) { const w = 22 + Math.floor(r() * 30); sky.push({ x, w, h: 20 + Math.floor(r() * 46) }); x += w + Math.floor(r() * 10) } }
  const skyW = sky[sky.length - 1].x + sky[sky.length - 1].w + 10
  const R = (x, y, w, h, al = 1) => { ctx.globalAlpha = al; ctx.fillStyle = fg; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  function draw(off, lift, bob) {
    ctx.clearRect(0, 0, W, TH)
    const so = off * 0.25; for (let rep = -1; rep < Math.ceil(W / skyW) + 1; rep++) for (const b of sky) R(rep * skyW + b.x - (so % skyW), GY - b.h, b.w, b.h, 0.09)
    R(0, GY, W, 2); for (let x = -((off) % 24); x < W; x += 24) R(x, GY + 6, 8, 1, 0.3)
    for (let x = -(off % 150) + 60; x < W; x += 150) { ctx.globalAlpha = 1; ctx.fillStyle = '#7a5230'; ctx.fillRect(x, GY - 18, 4, 18); ctx.fillStyle = ac; ctx.fillRect(x - 1, GY - 26, 6, 8); ctx.fillStyle = '#fff3b0'; ctx.fillRect(x + 1, GY - 24, 2, 4) } // torches
    for (const g of getGates()) { const sx = g / scale - off; if (sx > -20 && sx < W + 20) { R(sx, GY - 16, 2, 16); R(sx + 12, GY - 16, 2, 16); R(sx, GY - 17, 14, 2) } }
    ctx.globalAlpha = 1
    if (imgs) { ctx.imageSmoothingEnabled = false; paintParts(ctx, imgs, Math.round(W * 0.16), Math.round(GY - LEG + pose.drop - lift + bob), pose) }
  }
  function frame(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; fr++
    if (fr % 30 === 0) { const cs = getComputedStyle(root); fg = cs.getPropertyValue('--fg').trim() || '#fff'; ac = cs.getPropertyValue('--ac').trim() || '#ffd36b' }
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
