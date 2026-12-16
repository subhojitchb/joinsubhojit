import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { startRunner, startTrackRunner } from './runner.js'
import { profile, sections, heroMeta, aboutFacts, skills, steps, projects, upcoming, labsFacts, hatsIntro, hats, hatsFinale, labsStages } from './data.js'
gsap.registerPlugin(ScrollTrigger)

const THEMES = { // Minecraft dimensions and biomes
  nether: ['#3a0f10', '#ffe9d8', '#e2a98b', '#ff8c1a'], overworld: ['#9fd0ff', '#0e2340', '#37587f', '#2a8a2a'],
  cave: ['#1d2126', '#e8eef2', '#9aa8b3', '#3ee6d0'], void: ['#07050d', '#ece6ff', '#8f86bd', '#b36bff'],
  warped: ['#0d3b3a', '#d9fff6', '#86d3c5', '#1fe0c4'], crimson: ['#3b0b1d', '#ffe3ea', '#e39aae', '#ff5a78'],
  forest: ['#17331f', '#e6f6d8', '#9cc28d', '#5fe07c'], end: ['#e6e2ae', '#1b1233', '#5d5486', '#7a2cff'],
  obsidian: ['#0f0919', '#f1e8ff', '#a08fc7', '#c06bff'], ender: ['#1b102e', '#f1e8ff', '#a99bd0', '#8cff6a'],
}
const Words = ({ text, cls = 'w' }) => text.split(' ').map((w, i) => <Fragment key={i}>{cls === 'w' ? <span className="wm"><span className="w">{w}</span></span> : <span className="sw">{w}</span>}{' '}</Fragment>)

const PROPS = {
  dev: c => { const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h) }, O = '#241a24'
    R(6, 3, 36, 24, O); R(7, 4, 34, 22, '#1b2038'); [[9, 7, 10, '#7fd1ff'], [13, 10, 16, '#ffd36b'], [13, 13, 9, '#ff7b9c'], [17, 16, 18, '#9be28c'], [13, 19, 12, '#7fd1ff'], [9, 22, 6, '#ffd36b']].forEach(([x, y, w, col]) => R(x, y, w, 2, col))
    R(31, 22, 2, 3, '#f4f1ea'); R(21, 27, 6, 4, O); R(22, 27, 4, 3, '#8c93a1'); R(14, 31, 20, 2, O); R(15, 31, 18, 1, '#b8bec9')
    R(38, 28, 6, 6, O); R(39, 29, 4, 4, '#e8384f'); R(44, 30, 2, 3, O); R(41, 25, 1, 2, '#d8d5cf'); R(39, 24, 1, 3, '#d8d5cf') },
  mkt: c => { const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h) }, O = '#241a24'
    R(6, 15, 8, 9, O); R(7, 16, 6, 7, '#e8384f'); R(8, 24, 3, 7, O)
    for (let i = 0; i < 12; i++) { const h = 7 + i, y0 = Math.round(19 - h / 2); R(14 + i, y0, 1, h, '#e8384f'); R(14 + i, y0, 1, 1, O); R(14 + i, y0 + h - 1, 1, 1, O); if (i > 3 && i < 7) R(14 + i, y0 + 1, 1, h - 2, '#f4f1ea') }
    R(26, 10, 1, 19, O); R(30, 16, 2, 6, '#ffd36b'); R(34, 13, 2, 12, '#ffd36b'); R(38, 10, 2, 18, '#ffd36b')
    R(32, 31, 3, 4, '#46699e'); R(36, 28, 3, 7, '#46699e'); R(40, 24, 3, 11, '#8ce0c3'); R(44, 19, 3, 16, '#8ce0c3')
    ;['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && R(3 + i, 3 + j, 1, 1, '#ff7b9c'))) },
  pm: c => { const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h) }, O = '#241a24'
    R(4, 3, 40, 26, O); R(5, 4, 38, 24, '#f4f1ea'); R(8, 29, 2, 5, O); R(38, 29, 2, 5, O); R(17, 5, 1, 19, '#c9c3b8'); R(30, 5, 1, 19, '#c9c3b8')
    R(6, 5, 10, 2, '#46699e'); R(19, 5, 10, 2, '#e8a33a'); R(32, 5, 10, 2, '#2fa36b')
    ;[[7, 9, '#ffd36b'], [7, 16, '#ff9ecd'], [20, 9, '#9fc3e8'], [33, 9, '#ffd36b'], [33, 16, '#8ce0c3']].forEach(([x, y, col]) => { R(x, y, 8, 6, O); R(x + 1, y + 1, 6, 4, col); R(x + 2, y + 2, 4, 1, '#241a24') })
    R(7, 25, 33, 1, O); R(39, 24, 1, 3, O); R(40, 25, 1, 1, O) },
}
function PixelProp({ kind }) {
  const ref = useRef()
  useLayoutEffect(() => { const c = ref.current.getContext('2d'); c.clearRect(0, 0, 48, 36); PROPS[kind](c) }, [kind])
  return <canvas ref={ref} className="prop" width="48" height="36" aria-hidden="true" />
}

// a circle outline made of square pixels (midpoint algorithm); colour comes from CSS `color`
function ringPts(r) {
  const set = new Set(); let x = r, y = 0, err = 1 - r
  while (x >= y) { for (const [a, b] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) set.add((r + a) + ',' + (r + b)); y++; if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1 } }
  return [...set].map(k => k.split(',').map(Number))
}
function PixelRing({ dashed = false, className = '' }) { // a smooth thin ring (name kept from the pixel version)
  return <svg className={'pring ' + className} viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray={dashed ? '6 8' : undefined} /></svg>
}
// an image drawn at adjustable resolution: it can resolve from big chunky pixels into the full picture
function PixelImage({ src, alt, size }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'), img = new Image(), small = document.createElement('canvas'), sctx = small.getContext('2d')
    let cur = 1, ready = false
    const render = r => {
      cur = r; if (!ready) return
      const sw = Math.max(2, Math.round(cv.width * r)), sh = Math.max(2, Math.round(cv.height * r))
      small.width = sw; small.height = sh; sctx.drawImage(img, 0, 0, sw, sh)
      ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(small, 0, 0, cv.width, cv.height)
    }
    cv.__px = { set: render }
    img.onload = () => { ready = true; render(cur) }; img.src = src
  }, [src])
  return <canvas ref={ref} className="pxi" width={size[0]} height={size[1]} role="img" aria-label={alt} />
}

function Cube({ className, top, side, bottom, size }) {
  const f = n => `url(/tex/${n}.png)`
  return <span className={'deco ' + className} style={{ '--s': size, '--t': f(top), '--sd': f(side), '--b': f(bottom || side) }} aria-hidden="true"><span className="cube"><i className="f ft" /><i className="f fb" /><i className="f fl" /><i className="f fr" /><i className="f ff" /><i className="f fk" /></span></span>
}
const SLOT = { top: 'netherrack', about: 'grass_top', skills: 'diamond_ore', hats: 'obsidian', moodsync: 'warped', hold: 'crimson', clientflow: 'planks', upcoming: 'end_stone', curiosity: 'portal', contact: 'purpur' }
const Arrow = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>

export default function App() {
  const root = useRef(), lenis = useRef()
  const [active, setActive] = useState('top'), [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const ac = new AbortController()
    let tick, mm, stopIntro, introTimer, heroReady = false, navHidden = false, cleanups = []
    if (reduce) document.querySelector('.curtain').style.display = 'none'
    else {
      lenis.current = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.3 }); lenis.current.on('scroll', ScrollTrigger.update)
      tick = t => lenis.current.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    }
    const html = document.documentElement
    const stopRunner = startRunner(root.current.querySelector('.runner canvas'), { reduce, world: 'end' })
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-theme]').forEach(el => {
        const [bg, fg, mu, a] = THEMES[el.dataset.theme]
        const go = () => gsap.to(html, { '--bg': bg, '--fg': fg, '--mu': mu, '--ac': a, duration: reduce ? 0 : 1.5, ease: 'sine.inOut', overwrite: true })
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onEnter: go, onEnterBack: go })
      })
      gsap.utils.toArray('section[id]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && setActive(el.id) }))
      gsap.set('.brand-pfp', { autoAlpha: 0, scale: 0.5 })
      const lvl = document.querySelector('.xp-level span')
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => { lvl.textContent = Math.round(self.progress * 100) } })
      ScrollTrigger.create({ trigger: '#top', start: 'bottom 70%',
        onEnter: () => gsap.to('.brand-pfp', { autoAlpha: 1, scale: 1, duration: reduce ? 0 : 0.5, ease: 'back.out(1.8)' }),
        onLeaveBack: () => gsap.to('.brand-pfp', { autoAlpha: 0, scale: 0.5, duration: reduce ? 0 : 0.3 }) })
      if (reduce) return

      // opening: a pixel boy sprints across a night skyline (the loader), then the curtain splits onto the hero
      lenis.current?.stop()
      const heroTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: () => { heroReady = true } })
        .from('.hero .ch', { yPercent: 120, rotate: 2, opacity: 0, duration: 1.6, stagger: 0.04 })
        .from('.orbit-face', { scale: 1.15, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0.1)
        .from('.hero-sub, .hero-meta li', { opacity: 0, y: 16, duration: 1, stagger: 0.1 }, '-=0.9')
        .from('.nav nav button', { y: -16, opacity: 0, duration: 0.8, stagger: 0.06 }, '-=1.2')
      const exit = gsap.timeline({ paused: true, onComplete: () => lenis.current?.start() })
        .to('.cmark', { opacity: 0, y: -14, duration: 0.5, ease: 'power2.in' })
        .to('.cp-top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '>-0.1')
        .to('.cp-bot', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<')
        .add(() => heroTl.play(), '<0.25').set('.curtain', { display: 'none' })
      let finished = false
      const finish = () => { if (finished) return; finished = true; exit.play() }
      const cnt = document.querySelector('.ccount span'), word = document.querySelector('.cword')
      stopIntro = startRunner(document.querySelector('.cscene canvas'), { world: 'nether', once: true, auto: true, scale: innerWidth > 700 ? 2 : 1, seconds: 4,
        onProgress: p => { cnt.textContent = String(Math.round(p * 100)).padStart(2, '0'); word.textContent = p < 0.34 ? 'Generating the Nether' : p < 0.67 ? 'Lighting the portal' : 'Spawning player' }, onDone: finish })
      introTimer = setTimeout(finish, 9000)
      gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { scrub: 0.2, start: 0, end: 'max' } })
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => {
        const hide = self.direction === 1 && self.scroll() > 260 && innerWidth > 899 && !document.querySelector('.nav nav.open')
        if (hide !== navHidden) { navHidden = hide; gsap.to('.nav', { yPercent: hide ? -110 : 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto' }) }
      } })
      const hero = { trigger: '#top', scrub: true, start: 'top top', end: 'bottom top' }
      gsap.to('.line-mask:nth-child(1)', { xPercent: -7, ease: 'none', scrollTrigger: hero })
      gsap.to('.line-mask:nth-child(2)', { xPercent: 7, ease: 'none', scrollTrigger: hero })
      gsap.to('.hero-fade', { opacity: 0.1, y: -60, ease: 'none', scrollTrigger: hero })
      gsap.to('.orbit', { scale: 1.35, opacity: 0, ease: 'none', scrollTrigger: hero })

      gsap.utils.toArray('.hd, .big').forEach(h => gsap.from(h.querySelectorAll('.w'), { yPercent: 130, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: h, start: 'top 85%' } }))
      gsap.utils.toArray('.rule').forEach(r => gsap.from(r, { scaleX: 0, transformOrigin: 'left', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } }))
      gsap.utils.toArray('.deco').forEach((d, i) => gsap.fromTo(d, { y: i % 2 ? -60 : 120 }, { y: i % 2 ? 110 : -120, ease: 'none', scrollTrigger: { trigger: d.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } }))
      gsap.utils.toArray('.num').forEach(n => gsap.fromTo(n, { y: 90 }, { y: -90, ease: 'none', scrollTrigger: { trigger: n.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } }))
      gsap.fromTo('.sw', { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.about-text', start: 'top 75%', end: 'bottom 55%', scrub: true } })
      gsap.from('.about-facts > div', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.about-facts', start: 'top 88%' } })

      gsap.from('.skill-col', { y: 50, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' } })
      gsap.fromTo('.skill-col li', { '--p': 0 }, { '--p': 1, duration: 1.2, stagger: 0.06, ease: 'power3.inOut', scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' } })
      gsap.timeline({ scrollTrigger: { trigger: '.steps', start: 'top 78%', end: 'bottom 45%', scrub: true } })
        .fromTo('.step', { opacity: 0.25, y: 14 }, { opacity: 1, y: 0, stagger: 1, duration: 1 }).fromTo('.steps-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 4 }, 0)

      gsap.utils.toArray('.shot').forEach(el => {
        gsap.fromTo(el.querySelector('.shot-in'), { y: -24 }, { y: 24, ease: 'none', scrollTrigger: { trigger: el, scrub: true } })
        gsap.fromTo(el, { scale: 0.92 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, scrub: true, start: 'top bottom', end: 'center 60%' } })
        const cv = el.querySelector('.pxi'), o = { t: 0 }; cv.__px.set(0.03) // resolves from chunky pixels to the full picture
        gsap.to(o, { t: 1, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => cv.__px.set(0.03 * Math.pow(1 / 0.03, o.t)) })
      })
      gsap.utils.toArray('.ch-text > :not(.chapter-name)').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }))
      gsap.utils.toArray('.chapter-name').forEach((el, i) => {
        gsap.from(el.querySelectorAll('.ch'), { yPercent: 130, duration: 1.2, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 85%' } })
        gsap.fromTo(el, { x: i % 2 ? 60 : -60 }, { x: i % 2 ? -60 : 60, ease: 'none', scrollTrigger: { trigger: el, scrub: true, start: 'top bottom', end: 'bottom top' } })
      })
      gsap.utils.toArray('.chips').forEach(ul => gsap.from(ul.children, { y: 14, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: ul, start: 'top 92%' } }))
      gsap.utils.toArray('.facts').forEach(dl => gsap.from(dl.children, { x: -20, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: dl, start: 'top 92%' } }))
      gsap.utils.toArray('[data-n]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.n, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = Math.round(o.v) } }) })
      const sk = { v: 0 }, setSkew = gsap.quickSetter('.shot-in', 'skewY', 'deg'), clampSk = gsap.utils.clamp(-2.5, 2.5)
      ScrollTrigger.create({ onUpdate: self => { const v = clampSk(self.getVelocity() / -520); if (Math.abs(v) > Math.abs(sk.v)) { sk.v = v; gsap.to(sk, { v: 0, duration: 1.1, ease: 'power3', overwrite: true, onUpdate: () => setSkew(sk.v) }) } } })

      gsap.from('.up li', { y: 60, opacity: 0, duration: 1.1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.up', start: 'top 85%' } })
      gsap.fromTo('.cl-logo', { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: '.cl', scrub: true, start: 'top 90%', end: 'bottom 10%' } })
      gsap.fromTo('.stages-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.stages', scrub: true, start: 'top 75%', end: 'bottom 55%' } })
      gsap.from('.stage', { x: 30, opacity: 0, duration: 0.9, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.stages', start: 'top 80%' } })
      gsap.from('.cl-text > :not(.hd):not(.stages)', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.cl', start: 'top 70%' } })
      gsap.from('.links li', { x: -40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.links', start: 'top 88%' } })

      if (matchMedia('(pointer: fine)').matches) { // pointer-reactive depth
        const px = gsap.quickTo('.orbit-face', 'x', { duration: 0.8, ease: 'power3' }), py = gsap.quickTo('.orbit-face', 'y', { duration: 0.8, ease: 'power3' })
        addEventListener('mousemove', e => { px((e.clientX / innerWidth - 0.5) * 24); py((e.clientY / innerHeight - 0.5) * 24) }, { signal: ac.signal })
        const letters = gsap.utils.toArray('.hero .ch'), qy = letters.map(l => gsap.quickTo(l, 'y', { duration: 0.5, ease: 'power3' })), qr = letters.map(l => gsap.quickTo(l, 'rotation', { duration: 0.5, ease: 'power3' }))
        let pend = false, mx = 0, my = 0
        addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; if (!heroReady || scrollY > innerHeight * 0.8) return; letters.forEach((l, i) => { const r = l.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), f = Math.max(0, 1 - Math.hypot(dx, my - (r.top + r.height / 2)) / 220); qy[i](-f * 16); qr[i](dx / 220 * f * 8) }) }) }, { signal: ac.signal })
        const lk = document.querySelector('.cl-logo-link'); gsap.set(lk, { transformPerspective: 800 })
        const lx = gsap.quickTo(lk, 'rotationX', { duration: 0.6, ease: 'power3' }), ly = gsap.quickTo(lk, 'rotationY', { duration: 0.6, ease: 'power3' })
        lk.addEventListener('mousemove', e => { const r = lk.getBoundingClientRect(); ly(((e.clientX - r.left) / r.width - 0.5) * 22); lx(-((e.clientY - r.top) / r.height - 0.5) * 22) }, { signal: ac.signal })
        lk.addEventListener('mouseleave', () => { lx(0); ly(0) }, { signal: ac.signal })
        gsap.utils.toArray('.shot').forEach(el => {
          const img = el.querySelector('.browser'); gsap.set(img, { transformPerspective: 900 })
          const rx = gsap.quickTo(img, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(img, 'rotationY', { duration: 0.6, ease: 'power3' })
          el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8) }, { signal: ac.signal })
          el.addEventListener('mouseleave', () => { rx(0); ry(0) }, { signal: ac.signal })
        })
        gsap.utils.toArray('.btn').forEach(b => { // magnetic buttons
          const bx = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' })
          b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.25); by((e.clientY - r.top - r.height / 2) * 0.35) }, { signal: ac.signal })
          b.addEventListener('mouseleave', () => { bx(0); by(0) }, { signal: ac.signal })
        })
      }
      gsap.from('.index li', { x: -30, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.index', start: 'top 85%' } })
      gsap.from('.runner', { opacity: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 95%' } })
      const art = document.querySelector('.cl-art'), lens = document.querySelector('.cl-lens')
      if (art && lens) { // liquid-glass lens that drifts over the emblem and follows the pointer
        let hover = false, on = false, t = 0
        const lqx = gsap.quickTo(lens, 'x', { duration: 1.1, ease: 'power2' }), lqy = gsap.quickTo(lens, 'y', { duration: 1.1, ease: 'power2' })
        const tickLens = (_, dms) => { if (!on || hover) return; t += dms / 1000; const R = art.offsetWidth * 0.3; lqx(Math.cos(t * 0.6) * R); lqy(Math.sin(t * 0.9) * R * 0.7) }
        gsap.ticker.add(tickLens); cleanups.push(() => gsap.ticker.remove(tickLens))
        const turb = document.querySelector('#liquid feTurbulence'), tw = turb ? gsap.to(turb, { attr: { baseFrequency: '0.02 0.012' }, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }) : null
        ScrollTrigger.create({ trigger: art, onToggle: s => { on = s.isActive; s.isActive ? tw?.play() : tw?.pause() } })
        art.addEventListener('mouseenter', () => { hover = true }, { signal: ac.signal })
        art.addEventListener('mousemove', e => { const r = art.getBoundingClientRect(); lqx(e.clientX - r.left - r.width / 2); lqy(e.clientY - r.top - r.height / 2) }, { signal: ac.signal })
        art.addEventListener('mouseleave', () => { hover = false }, { signal: ac.signal })
      }
      mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => { // the versatility section: pinned, scrolls sideways while the boy runs along the bottom
        const sec = document.querySelector('.hats'), track = document.querySelector('.hats-track')
        sec.classList.add('h')
        const dist = () => track.scrollWidth - innerWidth + innerWidth * 0.08
        const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, pin: '.hats-pin', scrub: 0.8, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, refreshPriority: 1 } })
        gsap.utils.toArray('.hat').forEach(h => {
          const pr = h.querySelector('.prop'), tx = h.querySelector('.hat-text')
          if (pr) gsap.fromTo(pr, { x: 80 }, { x: -50, ease: 'none', scrollTrigger: { trigger: h, containerAnimation: tween, start: 'left 95%', end: 'right 5%', scrub: true } })
          gsap.fromTo(tx, { opacity: 0.2 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: h, containerAnimation: tween, start: 'left 92%', end: 'left 45%', scrub: true } })
        })
        const stop = startTrackRunner(document.querySelector('.hats-run canvas'), { getOffset: () => -gsap.getProperty(track, 'x'), getGates: () => [...track.children].slice(1).map(el => el.offsetLeft - 40), scale: innerHeight > 900 ? 2 : innerHeight > 740 ? 1.5 : 1 })
        return () => { stop(); sec.classList.remove('h') }
      })
      mm.add('(max-width: 899px)', () => { gsap.utils.toArray('.hat').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })) })
      mm.add('(min-width: 900px)', () => { // each project pins, then the next slides over it as it recedes
        const chs = gsap.utils.toArray('.chapter')
        chs.forEach((el, i) => {
          const next = chs[i + 1]; if (!next) return
          ScrollTrigger.create({ trigger: el, start: 'bottom bottom', end: () => '+=' + innerHeight, pin: true, pinSpacing: false, invalidateOnRefresh: true })
          gsap.to(el.querySelector('.chapter-in'), { scale: 0.92, opacity: 0.25, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
        })
      })
      const io = new IntersectionObserver(es => es.forEach(e => { e.target.style.animationPlayState = e.isIntersecting ? 'running' : 'paused' }), { rootMargin: '120px' })
      document.querySelectorAll('.cube, .cl-spin, .o-spin.slow, .cl-blobs i, .splash').forEach(n => io.observe(n)); cleanups.push(() => io.disconnect())
      requestAnimationFrame(() => ScrollTrigger.refresh()); document.fonts?.ready.then(() => ScrollTrigger.refresh())
    }, root)
    return () => { cleanups.forEach(f => f()); clearTimeout(introTimer); stopIntro?.(); stopRunner(); ac.abort(); mm?.revert(); ctx.revert(); if (tick) gsap.ticker.remove(tick); lenis.current?.destroy() }
  }, [])

  const go = id => { setOpen(false); const el = document.getElementById(id); lenis.current ? lenis.current.scrollTo(el, { duration: 1.9, easing: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }) : el.scrollIntoView() }

  return (
    <div ref={root}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.016" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" /></filter>
      </svg>
      <div className="curtain" aria-hidden="true">
        <div className="cp cp-top" /><div className="cp cp-bot" />
        <div className="cmark">
          <p className="cword">Generating the Nether</p>
          <p className="ccount"><span>00</span><small>%</small></p>
          <div className="cscene"><canvas /></div>
        </div>
      </div>
      <a className="skip" href="#about">Skip to content</a>
      <header className="nav">
        <button className="brand" onClick={() => go('top')} aria-label="Back to top"><img className="brand-pfp" src="/hero.webp" width="64" height="64" alt="" /></button>
        <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="nav" className={open ? 'open' : ''} aria-label="Primary">
          {sections.slice(1).map(([id, l]) => <button key={id} onClick={() => go(id)} aria-current={active === id ? 'true' : undefined}>{l}</button>)}
        </nav>
      </header>
      <div className="hud" aria-hidden="true">
        <div className="hearts">{Array.from({ length: 10 }, (_, i) => <i className="heart" key={i} />)}</div>
        <div className="xp-level"><span>0</span></div>
        <div className="xp"><div className="bar" /></div>
      </div>
      <nav className="rail" aria-label="Section progress">
        {sections.map(([id, l]) => <button key={id} className={'rd' + (active === id ? ' on' : '')} style={{ '--tx': `url(/tex/${SLOT[id]}.png)` }} onClick={() => go(id)} aria-label={l}><span>{l}</span></button>)}
      </nav>

      <main>
        <section id="top" data-theme="nether" className="hero">
          <div className="orbit">
            <div className="o-spin"><PixelRing className="or1" r={30} /></div>
            <div className="o-spin slow"><PixelRing className="or2" r={34} dashed /></div>
            <div className="orbit-face">
              <img className="orbit-real" src="/hero.webp" width="800" height="800" alt="Portrait of Subhojit Chakraborty" />
            </div>
          </div>
          <div className="hero-fade">
            <h1 className="hero-name" aria-label={profile.name}>
              {['Subhojit', 'Chakraborty'].map(w => <span className="line-mask" aria-hidden="true" key={w}>{[...w].map((c, i) => <span className="ch" key={i}>{c}</span>)}</span>)}
            </h1>
            <span className="splash" aria-hidden="true">Co-founder of Curiosity Labs!</span>
            <p className="hero-sub">I explore ideas, experiment with technology and build things that solve problems.</p>
            <ul className="hero-meta">{heroMeta.map(m => <li key={m}>{m}</li>)}</ul>
          </div>
        </section>

        <section id="about" data-theme="overworld" className="pad">
          <span className="rule" aria-hidden="true" /><span className="num" aria-hidden="true">01</span>
          <Cube className="d1" top="grass_top" side="grass_side" bottom="dirt" size="9rem" />
          <Cube className="d2" top="planks" side="planks" size="4.5rem" />
          <div className="about-grid">
            <div className="about-side"><h2 className="hd"><Words text="Learning by building." /></h2></div>
            <div className="about-text">
              <p><Words cls="sw" text="I love the moment an idea stops being a sketch and starts working in a browser. That is what I chase: pick a real problem, build a first version that actually runs, ship it, and learn from whatever breaks." /></p>
              <p><Words cls="sw" text="So far that has meant a multimodal mood estimator, a tool that makes you think twice before you buy, and a client-management product built around roles and separate data for every organisation. I work end to end: interfaces in React and Vite, data and sign-in with Supabase, deployment on Vercel, and privacy and security designed in from the start instead of bolted on." /></p>
              <p><Words cls="sw" text="I am a B.Tech student specialising in IoT, cybersecurity and blockchain, and I am still early, which is the fun part. I am also a co-founder of Curiosity Labs, where we are building towards robotics. Mostly I am curious, and I would rather prove it by building." /></p>
              <dl className="about-facts">{aboutFacts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
          </div>
        </section>

        <section id="skills" data-theme="cave" className="pad">
          <span className="rule" aria-hidden="true" /><span className="num" aria-hidden="true">02</span>
          <h2 className="hd"><Words text="What I work with" /></h2>
          <div className="skills-grid">
            {skills.map(([tier, note, items]) => <div className="skill-col" key={tier}><h3>{tier}</h3><p className="note">{note}</p><ul>{items.map(s => <li key={s}>{s}</li>)}</ul></div>)}
          </div>
          <h3 className="sub">How I build</h3>
          <ol className="steps"><span className="steps-line" aria-hidden="true"><span className="steps-fill" /></span>
            {steps.map(([t, d], i) => <li className="step" key={t}><b>0{i + 1}</b><h4>{t}</h4><p>{d}</p></li>)}
          </ol>
        </section>

        <section id="hats" data-theme="void" className="hats">
          <div className="hats-pin">
            <div className="hats-head">
              <p className="kicker">{hatsIntro.kicker}</p>
              <h2 className="hd"><Words text={hatsIntro.title} /></h2>
              <p className="big"><Words text={hatsIntro.sub} /></p>
            </div>
            <div className="hats-track">
              {hats.map((h, i) => (
                <article className="hat" key={h.id}>
                  <PixelProp kind={h.prop} />
                  <div className="hat-text">
                    <p className="kicker">Hat {'0' + (i + 1)} / 03</p>
                    <h3>{h.label}</h3><p className="hat-role">{h.role}</p>
                    <p>{h.blurb}</p>
                    <div className="hat-notes">
                      <p className="hat-note"><b>In my work</b>{h.evidence}</p>
                      <p className="hat-note"><b>For an organisation</b>{h.value}</p>
                    </div>
                    <ul className="chips">{h.tags.map(t => <li key={t}>{t}</li>)}</ul>
                  </div>
                </article>))}
              <article className="hat hat-final">
                <div className="hat-text">
                  <p className="kicker">The finish line</p>
                  <h3>{hatsFinale.title}</h3>
                  <ul className="vals">{hatsFinale.points.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
                  <p className="hat-role">{hatsFinale.note}</p>
                </div>
              </article>
            </div>
            <div className="hats-run" aria-hidden="true"><canvas /></div>
          </div>
        </section>

        <section className="pad work-intro">
          <span className="rule" aria-hidden="true" />
          <h2 className="hd"><Words text="Selected work" /></h2>
          <p className="big"><Words text="Three projects, each at a different stage. Open any one to jump straight to it." /></p>
          <ol className="index">{projects.map((p, i) => <li key={p.id}><button onClick={() => go(p.id)}><b>0{i + 1}</b><span className="ix-name">{p.name}</span><span className="ix-cat">{p.category}</span><span className="ix-status">{p.status}</span><Arrow /></button></li>)}</ol>
        </section>

        {projects.map((p, i) => (
          <section id={p.id} key={p.id} data-theme={['warped', 'crimson', 'forest'][i]} className={'chapter c' + (i + 1)}>
            <div className="chapter-in">
              <div className="shot" role="img" aria-label={p.name + ' preview'}>
                <div className="shot-in"><div className="browser"><div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>{p.demo ? new URL(p.demo).host : p.name}</span></div><PixelImage src={p.shots[0]} alt={p.name + ' screenshot'} size={p.size} /></div></div>
              </div>
              <div className="ch-text">
                <p className="kicker">Project {'0' + (i + 1)} / 03</p>
                <h2 className="chapter-name" aria-label={p.name}>{[...p.name].map((c, k) => <span className="mask" aria-hidden="true" key={k}><span className="ch">{c}</span></span>)}</h2>
                <p className="tagline">{p.tagline}</p>
                <div className="meta-row"><span className="status">{p.status}</span><span className="cat">{p.category}</span></div>
                <p className="lead">{p.purpose}</p>
                <p>{p.description}</p>
                <div className="stat"><b data-n={p.stat.n}>{p.stat.n}</b><span>{p.stat.label}</span></div>
                <ul className="chips">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
                <dl className="facts">{p.facts.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
                <div className="actions">
                  {p.demo && <a className="btn" href={p.demo} target="_blank" rel="noopener noreferrer">Visit live site <Arrow /></a>}
                  {p.github && <a className="btn ghost" href={p.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
                </div>
              </div>
            </div>
          </section>))}

        <section id="upcoming" data-theme="end" className="pad">
          <span className="rule" aria-hidden="true" /><span className="num" aria-hidden="true">06</span>
          <Cube className="d1" top="end_stone" side="end_stone" size="9rem" />
          <Cube className="d2" top="purpur" side="purpur" size="4.5rem" />
          <h2 className="hd"><Words text="Upcoming capabilities" /></h2>
          <p className="soon"><span className="dot" aria-hidden="true" /> Coming soon</p>
          <p className="big"><Words text="Areas I intend to learn. None of these is an existing strength." /></p>
          <ul className="up">{upcoming.map(([t, n, d]) => <li key={t}><span className="tag">Focus area</span><h3>{t}</h3><p>{n}</p><p className="why">{d}</p><span className="soon sm"><span className="dot" aria-hidden="true" /> Coming soon</span></li>)}</ul>
        </section>

        <section id="curiosity" data-theme="obsidian" className="pad">
          <span className="rule" aria-hidden="true" /><span className="num" aria-hidden="true">07</span>
          <div className="cl">
            <div className="cl-art">
              <div className="cl-blobs" aria-hidden="true"><i /><i /><i /></div>
              <div className="cl-spin" aria-hidden="true"><PixelRing className="cr1" r={30} /><b className="cl-dot" /></div>
              <div className="cl-spin rev" aria-hidden="true"><PixelRing className="cr2" r={34} dashed /></div>
              <a href={profile.labs} target="_blank" rel="noopener noreferrer" aria-label="Visit the Curiosity Labs website" className="cl-logo-link"><img className="cl-logo" src="/curiosity-circle.webp" width="800" height="800" alt="Curiosity Labs logo" /></a>
              <div className="cl-bezel" aria-hidden="true" />
              <div className="cl-lens" aria-hidden="true" />
            </div>
            <div className="cl-text">
              <p className="kicker">Co-founder</p>
              <h2 className="hd"><Words text="Curiosity Labs" /></h2>
              <p className="big"><Words text="I am a co-founder of Curiosity Labs." /></p>
              <p>Curiosity Labs is a company we are building from the ground up. It is early-stage, with robotics as the direction we are heading towards, and it stands behind products like ClientFlow.</p>
              <ol className="stages"><span className="stages-line" aria-hidden="true"><span className="stages-fill" /></span>
                {labsStages.map(([t, d, st]) => <li className={'stage ' + st} key={t}><i aria-hidden="true" /><div><h4>{t}</h4><p>{d}</p></div></li>)}
              </ol>
              <dl className="facts">{labsFacts.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
              <a className="btn" href={profile.labs} target="_blank" rel="noopener noreferrer">Visit joincuriositylabs.vercel.app <Arrow /></a>
            </div>
          </div>
        </section>

        <section id="contact" data-theme="ender" className="pad">
          <span className="rule" aria-hidden="true" /><span className="num" aria-hidden="true">08</span>
          <Cube className="d1" top="obsidian" side="obsidian" size="9rem" />
          <Cube className="d2" top="glowstone" side="glowstone" size="4.5rem" />
          <h2 className="hd"><Words text="Contact" /></h2>
          <p className="big"><Words text="Interested in what I'm building? Explore my work, follow my experiments and connect with me." /></p>
          <p className="open">Happy to talk about projects, ideas, collaborations, or feedback on anything above.</p>
          <ul className="links">
            <li><a href={'mailto:' + profile.email}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg>{profile.email}</a></li>
            <li><a href={profile.github} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1-4-2-6-2m12 4v-3c0-1 0-2-1-3 3 0 6-1 6-6 0-1-.5-2.500-1.500-3.500.3-1 .3-2.500 0-3.500 0 0-1 0-3 1.500a10 10 0 0 0-5 0C8 2.500 7 2.500 7 2.500c-.3 1-.3 2.500 0 3.500C6 7 5.500 8 5.500 9.500c0 5 3 6 6 6-1 1-1 2-1 3v3" /></svg>github.com/subhojitchb</a></li>
          </ul>
        </section>
      </main>

      <footer className="foot">
        <div className="runner" aria-hidden="true"><canvas /></div>
        <div className="foot-in">
          <p>© 2026 Subhojit Chakraborty. All Rights Reserved.</p>
          <p>Design, code and content on this site are original work and may not be reproduced without permission.</p>
          <button onClick={() => go('top')}>Back to top</button>
        </div>
      </footer>
    </div>
  )
}
